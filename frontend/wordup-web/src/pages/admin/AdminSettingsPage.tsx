import { useTheme } from '../../app/theme';
import { useAppSelector } from '../../app/hooks';
import { PaperCard } from '../../components/common/PaperCard';

export function AdminSettingsPage() {
  const admin = useAppSelector((state) => state.auth.user);
  const { theme } = useTheme();
  const apiBaseUrl =
    import.meta.env.VITE_API_BASE_URL || 'Chua cau hinh VITE_API_BASE_URL trong frontend env';

  const settings = [
    { label: 'App name', value: 'WordUp' },
    {
      label: 'API base URL',
      value: apiBaseUrl,
    },
    { label: 'Current admin', value: admin?.email ?? 'Không xác định' },
    { label: 'Environment note', value: 'Frontend MVP settings placeholder only.' },
    { label: 'Theme mode', value: theme === 'dark' ? 'Dark' : 'Light' },
  ];

  return (
    <div className="space-y-6">
      <PaperCard className="space-y-4 bg-white/92">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[color:var(--ink)]/56">
          Admin Settings
        </p>
        <h1 className="text-3xl font-black text-[color:var(--ink)]">
          MVP settings placeholder cho khu vực quản trị
        </h1>
        <p className="text-sm leading-7 text-[color:var(--ink)]/72">
          Bước này chưa cần backend settings API. Trang chỉ hiển thị những thông tin
          cấu hình cơ bản để admin biết đang thao tác trên đúng môi trường frontend.
        </p>
      </PaperCard>

      <PaperCard className="space-y-4 bg-white/90">
        {settings.map((setting) => (
          <div
            key={setting.label}
            className="rounded-[22px] border border-[color:var(--line)]/18 bg-[color:var(--paper)]/76 px-5 py-4"
          >
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[color:var(--ink)]/56">
              {setting.label}
            </p>
            <p className="mt-2 text-base font-semibold text-[color:var(--ink)]">
              {setting.value}
            </p>
          </div>
        ))}
      </PaperCard>
    </div>
  );
}
