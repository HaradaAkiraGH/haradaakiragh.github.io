import { useProfile } from '../components/profile/useProfile';
import { ProfileHeader } from '../components/profile/ProfileHeader';
import { ProfileSections } from '../components/profile/ProfileSections';
import { AppearanceDialog } from '../components/profile/AppearanceDialog';
import { ProfileSettings } from '../components/profile/ProfileSettings';

export const ProfilePage = () => {
  const model = useProfile();
  return (
    <div className="space-y-6 pb-10 w-full">
      <style>{`
        main > div {
          max-width: 1540px !important;
        }
      `}</style>

      <ProfileHeader {...model} />
      <ProfileSections {...model} />
      <AppearanceDialog {...model} />
      <ProfileSettings {...model} />
    </div>
  );
};