import '../components/characters/encyclopedia.css';
import { useProfile } from '../components/profile/useProfile';
import { ProfileCropDialog } from '../components/profile/ProfileCropDialog';
import { ProfileHeader } from '../components/profile/ProfileHeader';
import { ProfileSections } from '../components/profile/ProfileSections';
import { AppearanceDialog } from '../components/profile/AppearanceDialog';
import { ProfileSettings } from '../components/profile/ProfileSettings';

export const ProfilePage = () => {
  const model = useProfile();
  return (
    <div className="space-y-4 pb-10 w-full">
      <ProfileHeader {...model} />
      <ProfileSections {...model} />
      <AppearanceDialog {...model} />
      <ProfileSettings {...model} />
      {model.cropRequest && <ProfileCropDialog request={model.cropRequest} storageError={model.appearanceError}
        onCancel={() => model.setCropRequest(null)} onSave={model.saveCrop} />}
    </div>
  );
};