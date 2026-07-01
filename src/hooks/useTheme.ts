import { useAppSelector } from '../store';
import { getTheme, Theme } from '../theme/theme';

export const useTheme = (): Theme => {
  const isDark = useAppSelector((state) => state.theme.isDark);
  return getTheme(isDark);
};

export default useTheme;
