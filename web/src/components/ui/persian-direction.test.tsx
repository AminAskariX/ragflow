import { fireEvent, render, screen } from '@testing-library/react';
import { Tabs, TabsList, TabsTrigger } from './tabs';
import { RadioGroup, RadioGroupItem } from './radio-group';
import { PaginationNext, PaginationPrevious } from './pagination';
import { Breadcrumb, BreadcrumbList, BreadcrumbSeparator } from './breadcrumb';
import { LoadingDots } from '../loading-dots';

let mockLanguage = 'fa';
jest.mock('react-i18next', () => ({
  useTranslation: () => ({
    i18n: { language: mockLanguage },
    t: (key: string, fallback?: string) =>
      mockLanguage === 'fa'
        ? (({ 'common.previousPage': 'صفحه قبل', 'common.nextPage': 'صفحه بعد', 'common.localizedUi.breadcrumb': 'مسیر پیمایش', 'common.localizedUi.loading': 'در حال بارگیری' } as Record<string, string>)[key] ?? fallback ?? key)
        : fallback ?? key,
  }),
}));

beforeEach(() => { mockLanguage = 'fa'; });

const TabFixture = ({ dir }: { dir?: 'rtl' | 'ltr' }) => (
  <Tabs defaultValue="one" data-testid="tabs-root" dir={dir}>
    <TabsList><TabsTrigger value="one">One</TabsTrigger><TabsTrigger value="two">Two</TabsTrigger></TabsList>
  </Tabs>
);

describe('Persian direction controls', () => {
  test('tabs respect Persian direction and explicit overrides', () => {
    const { rerender } = render(<TabFixture />);
    expect(screen.getByTestId('tabs-root')).toHaveAttribute('dir', 'rtl');
    rerender(<TabFixture dir="ltr" />);
    expect(screen.getByTestId('tabs-root')).toHaveAttribute('dir', 'ltr');
  });
  test('tabs return to LTR after a language switch', () => {
    const { rerender } = render(<TabFixture />);
    mockLanguage = 'en';
    rerender(<TabFixture />);
    expect(screen.getByTestId('tabs-root')).toHaveAttribute('dir', 'ltr');
  });
  test('radio groups respect explicit direction and Persian defaults', () => {
    const { rerender } = render(<RadioGroup><RadioGroupItem value="a" aria-label="A" /></RadioGroup>);
    expect(screen.getByRole('radiogroup')).toHaveAttribute('dir', 'rtl');
    rerender(<RadioGroup dir="ltr"><RadioGroupItem value="a" aria-label="A" /></RadioGroup>);
    expect(screen.getByRole('radiogroup')).toHaveAttribute('dir', 'ltr');
  });
  test('pagination labels and callbacks are accessible in Persian', () => {
    const next = jest.fn(), prev = jest.fn();
    render(<><PaginationPrevious onClick={prev} /><PaginationNext onClick={next} /></>);
    fireEvent.click(screen.getByRole('link', { name: 'صفحه قبل' }));
    fireEvent.click(screen.getByRole('link', { name: 'صفحه بعد' }));
    expect(prev).toHaveBeenCalledTimes(1);
    expect(next).toHaveBeenCalledTimes(1);
  });
});

describe('Localized accessibility labels', () => {
  test('breadcrumb has Persian label and allows an explicit override', () => {
    const { rerender } = render(<Breadcrumb><BreadcrumbList><BreadcrumbSeparator /></BreadcrumbList></Breadcrumb>);
    expect(screen.getByRole('navigation', { name: 'مسیر پیمایش' })).toBeInTheDocument();
    rerender(<Breadcrumb aria-label="Custom path"><BreadcrumbList /></Breadcrumb>);
    expect(screen.getByRole('navigation', { name: 'Custom path' })).toBeInTheDocument();
  });
  test('loading indicator updates its accessible label when language changes', () => {
    const { rerender } = render(<LoadingDots />);
    expect(screen.getByLabelText('در حال بارگیری')).toBeInTheDocument();
    mockLanguage = 'en';
    rerender(<LoadingDots />);
    expect(screen.getByLabelText('Loading')).toBeInTheDocument();
  });
});
