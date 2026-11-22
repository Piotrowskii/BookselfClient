import { Component, input, output, inject, signal, computed, effect } from '@angular/core';  
import { form, FormField, required, validateHttp, FormRoot } from '@angular/forms/signals'; 
import { IonIcon, IonButton, IonItem, IonInput, IonTextarea, IonList, IonLabel, IonText, IonSpinner } from '@ionic/angular'; 
import { addIcons } from 'ionicons'; 
import { person, closeCircle, pencil, arrowUndo, trashBin, personAdd, checkmark, close, personRemove, library } from 'ionicons/icons'; 
import { MemberDto } from '../../../../core/interfaces/api/member-dto'; 
import { MemberUpdateDto } from '../../../../core/interfaces/api/member-update-dto'; 
import { CountryDto } from '../../../../core/interfaces/api/country-dto'; 
import { FriendConnectionStatus } from '../../../../core/enums/api/friend-connection-status';
import { FilePicker } from '@capawesome/capacitor-file-picker';
import { Environment } from '../../../../environments/environment.development'; 
import { UserService } from '../../../../core/services/user-service'; 
import { MemberService } from '../../../../core/services/member-service';
import { FriendService } from '../../../../core/services/friend-service';
import { SyncService } from '../../../../core/services/sync-service';
import { allCountries } from '../../../../../public/assets/country-list';
import { MemberPictureComponent } from '../../../../shared/member-picture/member-picture';
import { finalize, firstValueFrom } from 'rxjs';
import { IonInputHelpers } from '../../../../helpers/ion-input-helpers';
import { MaskitoDirective } from '@maskito/angular';
import { SyncRepository } from '../../../../database/repositories/sync-repository';
import { Router } from '@angular/router';
import { ToastService } from '../../../../core/services/toast-service';
import { ProfileVisibility } from '../../../../core/enums/api/profile-visibility';

interface MemberUpdateModel {
  displayName: string;
  description: string;
  country: string;
}

@Component({
  selector: 'app-profile-header',
  imports: [IonIcon, IonButton, IonItem, IonInput, IonTextarea, IonList, IonLabel, FormField, IonText, MemberPictureComponent, FormRoot, IonSpinner, MaskitoDirective],
  templateUrl: './profile-header.html'
})
export class ProfileHeader {
  public member = input.required<MemberDto>();
  public isOwnProfile = input<boolean>(true);
  public friendshipStatus = input<FriendConnectionStatus | undefined>(undefined);

  public profileUpdated = output<MemberDto>();
  public friendshipChanged = output<FriendConnectionStatus>();

  private environment = inject(Environment);
  private userService = inject(UserService);
  private memberService = inject(MemberService);
  private friendService = inject(FriendService);
  private syncService = inject(SyncService);
  private syncRepository = inject(SyncRepository);
  private toastService = inject(ToastService);
  private router = inject(Router);

  protected FriendStatus = FriendConnectionStatus;
  protected isProcessingFriendAction = signal(false);
  protected loadingMemberLibrary = signal(false);

  protected isEditing = signal(false);
  protected selectedCountry = signal<CountryDto | null>(null);
  protected formSavingError = signal<string | undefined>(undefined);

  protected editModel = signal<MemberUpdateModel>({
    displayName: '',
    description: '',
    country: '',
  });
  
  protected InputHelpers = IonInputHelpers;
  protected editForm = form(this.editModel, (schemaPath) => {
    required(schemaPath.displayName, { message: 'Nazwa użytkownika jest wymagana' });

    validateHttp(schemaPath.displayName, {
      debounce: 500,
      request: ({ value }) => {
        const displayName = value()?.trim() ?? null;

        if (displayName === null || displayName === this.member().displayName) return undefined;

        return this.userService.checkUsernameAvailabilityUrl(displayName);
      },
      onSuccess: (response: boolean) => {
        return response ? null : {kind: 'displayNameTaken', message: 'Nazwa użytkownika jest zajęta'};
      },
      onError: (_) => {
        return {kind: 'displayNameTakenError', message: 'Błąd serwera podczas sprawdzania dostępności nazwy'};
      }
    });
  },{
    submission: {
      action: async (editForm) => {
        const form = editForm().value();
        this.formSavingError.set(undefined);

        const selectedCountry = this.selectedCountry();
        const newImage = this.selectedPhotoFile();
        const shouldDeleteImage = this.wantsToDeletePhoto();

        try {
          if (shouldDeleteImage) {
            await firstValueFrom(this.memberService.deletePhoto());
          } else if (newImage) {
            await firstValueFrom(this.memberService.uploadPhoto(newImage));
          }
        } catch (error) {
          this.formSavingError.set('Wystąpił błąd serwera. Spróbuj ponownie później');
          return; 
        }

        const payload: MemberUpdateDto = {
          displayName: form.displayName.trim(),
          description: form.description.trim(),
          countryCode: selectedCountry ? selectedCountry.code : null,
        };

        this.memberService.updateMember(payload).subscribe({
          next: async (memberDto) => {
            this.isEditing.set(false);
            this.profileUpdated.emit(memberDto);
            if(memberDto.id === this.userService.currentUser()?.id){
              await this.userService.updateUserMemberInformation(memberDto);
            }
          },
          error: (_) => this.formSavingError.set('Wystąpił błąd serwera. Spróbuj ponownie później'),
        });
      }
    }
  });

  protected countries = allCountries;

  protected filteredCountries = computed(() => {
    const search = this.editForm.country().value()?.toLowerCase() || '';
    const list = this.countries;
    if (this.selectedCountry()) return [];
    if (!search) return [];
    return list.filter(c => c.name.toLowerCase().includes(search) || c.code.toLowerCase().includes(search)).slice(0,5);
  });

  protected selectedPhotoFile = signal<File | null>(null);
  protected photoPreviewUrl = signal<string | null>(null);
  protected wantsToDeletePhoto = signal(false);
  protected photoSelectionError = signal<string | undefined>(undefined);

  protected currentPreviewUrl = computed(() => {
    if (this.photoPreviewUrl()) return this.photoPreviewUrl();
    if (this.wantsToDeletePhoto()) return null;
    return this.member().imageUrl;
  });

  protected canViewLibrary = computed(() => {
    if (this.isOwnProfile()) return true;
    return this.member().preferences?.profileVisibility === ProfileVisibility.CanViewAll;
  });

  constructor() {
    addIcons({ person, closeCircle, pencil, arrowUndo, trashBin, personAdd, checkmark, close, personRemove, library });
  }

  protected sendFriendRequest(): void {
    this.isProcessingFriendAction.set(true);
    this.friendService.sendFriendRequest(this.member().id).subscribe({
      next: () => {
        this.isProcessingFriendAction.set(false);
        this.friendshipChanged.emit(FriendConnectionStatus.PendingSentByMe);
      },
      error: (err) => {
        console.error('Błąd wysyłania zaproszenia:', err);
        this.isProcessingFriendAction.set(false);
      }
    });
  }

  protected acceptFriendRequest(): void {
    this.isProcessingFriendAction.set(true);
    this.friendService.acceptFriendRequest(this.member().id).subscribe({
      next: () => {
        this.isProcessingFriendAction.set(false);
        this.friendshipChanged.emit(FriendConnectionStatus.Friends);
      },
      error: (err) => {
        console.error('Błąd akceptacji zaproszenia:', err);
        this.isProcessingFriendAction.set(false);
      }
    });
  }

  protected removeFriendOrRequest(): void {
    this.isProcessingFriendAction.set(true);
    this.friendService.removeFriendOrRequest(this.member().id).subscribe({
      next: () => {
        this.isProcessingFriendAction.set(false);
        this.friendshipChanged.emit(FriendConnectionStatus.None);
      },
      error: (err) => {
        console.error('Błąd usuwania relacji:', err);
        this.isProcessingFriendAction.set(false);
      }
    });
  }

  protected startEditing(): void {
    this.formSavingError.set(undefined);

    this.wantsToDeletePhoto.set(false);
    this.photoPreviewUrl.set(null);
    this.selectedPhotoFile.set(null);
    this.photoSelectionError.set(undefined);

    const user = this.member();
    this.editModel.set({
      displayName: user.displayName,
      description: user.description || '',
      country: '',
    });
    this.selectedCountry.set(null);

    const countryList = this.countries;

    if (countryList.length > 0) {
      if (user?.countryCode) {
        const found = countryList.find(c => c.code.toLowerCase() === user.countryCode?.toLowerCase());
        if (found) {
          this.selectedCountry.set(found);
          this.editForm.country().value.set(found.name);
        }
      }
    }
    this.isEditing.set(true);
  }

  protected cancelEditing(): void {
    this.isEditing.set(false);
  }

  protected async selectPhoto(): Promise<void> {
    this.photoSelectionError.set(undefined);

    try {
      const result = await FilePicker.pickImages({
        readData: false ,
      });

      const picked = result.files[0];
      if (!picked) return;

      const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
      if (!allowedTypes.includes(picked.mimeType || '')) {
        this.photoSelectionError.set('Zły format pliku (tylko JPG, PNG, WebP)');
        return; 
      }

      const MAX_SIZE = 5242880;
      if (picked.size && picked.size > MAX_SIZE) {
        this.photoSelectionError.set('Plik jest za duży (max 5 MB)');
        return;
      }

      if (picked.webPath) {
        const res = await fetch(picked.webPath);
        const blob = await res.blob();

        const file = new File([blob], picked.name || 'photo.jpg', { 
          type: picked.mimeType 
        });

        this.selectedPhotoFile.set(file);
        this.photoPreviewUrl.set(picked.webPath);
        this.wantsToDeletePhoto.set(false);
      } 
      else{
        console.error('Plugin nie zwrócił ścieżki webPath pliku.');
      };
    } catch (error) {
      console.log('Anulowano wybór zdjęcia lub wystąpił błąd', error);
    }
  }

  protected unselectPhoto(): void {
    this.selectedPhotoFile.set(null);
    this.photoPreviewUrl.set(null);
  }

  protected logout(): void {
    this.userService.logout();
  }

  protected selectAutocompleteCountry(country: CountryDto): void {
    this.selectedCountry.set(country);
    this.editForm.country().value.set(country.name);
  }

  protected clearCountrySelection(): void {
    this.editForm.country().value.set('');
    this.selectedCountry.set(null);
  }

  protected async checkChanges(): Promise<void> {
    this.syncService.checkForUnsyncedChanges();
    console.log(await this.syncRepository.getUnsyncedRecords());
    console.log(await this.syncRepository.getSyncInfo());
  }

  protected syncChanges(): void {
    this.syncService.synchronizeWithServer();
  }

  protected goToMemberLibrary(){
    if(!this.canViewLibrary() || this.loadingMemberLibrary()) return;
    this.loadingMemberLibrary.set(true);

    const member = this.member();

    this.memberService.getMemberBookshelfNames(member.id).pipe(
      finalize(() => this.loadingMemberLibrary.set(false))
    ).subscribe({
      next: (bookshelfNames) => {
        this.router.navigate(['home/library'], {
          state: {
            visitMember: member,
            memberBookshelfNames: bookshelfNames
          }
        });
      },
      error: (err) => {
        this.toastService.showToast("Błąd podczas ładowania biblioteki");
      },
    })
  }
}