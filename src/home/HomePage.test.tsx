import { getConfig } from '@edx/frontend-platform';

import {
  render, screen, waitFor, within,
} from '@src/setupTest';
import { useCourseListSearch } from '@src/data/course-list-search/hooks';
import { mockCourseListSearchResponse } from '@src/__mocks__';

import HomePage from './HomePage';

jest.mock('@edx/frontend-platform', () => ({
  getConfig: jest.fn(() => ({
    SITE_NAME: process.env.SITE_NAME,
    ENABLE_COURSE_DISCOVERY: process.env.ENABLE_COURSE_DISCOVERY,
    LMS_BASE_URL: process.env.LMS_BASE_URL,
    FAVICON_URL: process.env.FAVICON_URL,
  })),
  ensureConfig: jest.fn(),
}));

jest.mock('@src/data/course-list-search/hooks', () => ({
  useCourseListSearch: jest.fn(),
}));

const mockCourseListSearch = useCourseListSearch as jest.Mock;

describe('HomePage', () => {
  beforeEach(() => {
    mockCourseListSearch.mockReturnValue({
      data: mockCourseListSearchResponse,
      isLoading: false,
      isError: false,
    });
  });

  it('sets correct document title', async () => {
    render(<HomePage />);

    await waitFor(() => {
      expect(document.title).toBe(process.env.SITE_NAME);
    });
  });

  it('renders the legacy Tarjih homepage sections', async () => {
    render(<HomePage />);

    expect(screen.getByTestId('jiltarjih-hero')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 1, name: 'أكاديمية جيل الترجيح' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('ماذا تريد أن تتعلم اليوم؟')).toBeInTheDocument();

    expect(screen.getByText('كيف أبدأ التعلم؟')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'ابدأ رحلتك بخطوات واضحة ومباشرة' })).toBeInTheDocument();

    expect(screen.getByText('أحدث المساقات')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'أحدث الفرص التعليمية' })).toBeInTheDocument();

    expect(screen.getByText('شركاؤنا')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'شبكة من المؤسسات الداعمة والملهمة' })).toBeInTheDocument();

    expect(screen.getByText('يقولون عنا')).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: 'شهادات تعكس أثر التجربة' })).toBeInTheDocument();
  });

  it('renders the existing home courses list slot content', async () => {
    render(<HomePage />);

    await waitFor(() => {
      expect(screen.queryByTestId('spinner')).not.toBeInTheDocument();
    });

    const courseCards = screen.getAllByRole('link').filter(link => (
      link.getAttribute('href')?.startsWith('/courses/')
    ));

    expect(courseCards).toHaveLength(mockCourseListSearchResponse.results.length);

    const firstCourseCard = within(courseCards[0]);
    const firstCourse = mockCourseListSearchResponse.results[0];

    expect(firstCourseCard.getByText(firstCourse.data.content.displayName)).toBeInTheDocument();
    expect(firstCourseCard.getByText('ينطلق قريبا')).toBeInTheDocument();
    expect(firstCourseCard.getByText('التسجيلات مفتوحة')).toBeInTheDocument();
  });

  it('hides the search field when course discovery is disabled', () => {
    (getConfig as jest.Mock).mockReturnValue({
      SITE_NAME: process.env.SITE_NAME,
      ENABLE_COURSE_DISCOVERY: false,
      LMS_BASE_URL: process.env.LMS_BASE_URL,
      FAVICON_URL: process.env.FAVICON_URL,
    });

    render(<HomePage />);

    expect(screen.queryByRole('search')).not.toBeInTheDocument();
    expect(screen.queryByPlaceholderText('ماذا تريد أن تتعلم اليوم؟')).not.toBeInTheDocument();
  });
});
