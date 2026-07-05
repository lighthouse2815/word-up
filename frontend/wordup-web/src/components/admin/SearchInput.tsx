import { Search } from 'lucide-react';

type SearchInputProps = {
  label?: string;
  placeholder: string;
  value: string;
  onChange: (value: string) => void;
};

export function SearchInput({
  label,
  placeholder,
  value,
  onChange,
}: SearchInputProps) {
  return (
    <label className="block">
      {label ? (
        <span className="mb-2 block text-sm font-semibold text-[color:var(--ink)]">
          {label}
        </span>
      ) : null}
      <span className="flex items-center gap-3 rounded-[20px] border-2 border-[color:var(--line)]/28 bg-white/90 px-4 py-3 text-sm text-[color:var(--ink)] shadow-[var(--shadow-soft)] focus-within:border-[color:var(--ink)]/42 focus-within:bg-white focus-within:ring-4 focus-within:ring-[color:var(--blue)]/32">
        <Search className="h-4 w-4 text-[color:var(--ink)]/55" />
        <input
          className="w-full bg-transparent outline-none placeholder:text-[color:var(--ink)]/42"
          onChange={(event) => onChange(event.target.value)}
          placeholder={placeholder}
          type="text"
          value={value}
        />
      </span>
    </label>
  );
}
