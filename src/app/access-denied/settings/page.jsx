import AccessDeniedClient from './AccessDeniedClient';

export const metadata = {
  title: 'Access denied',
  description: 'You do not have permission to view restaurant settings.',
};

export default function SettingsAccessDeniedPage() {
  return <AccessDeniedClient />;
}
