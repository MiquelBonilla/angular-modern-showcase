import { render, screen } from '@testing-library/angular';
import userEvent from '@testing-library/user-event';
import { PaginatorComponent } from './paginator.component';
import { translocoTestingModule } from '../../../../test-helpers';

async function setup(currentPage: number, totalPages: number) {
  const pageChange = vi.fn();
  const { fixture } = await render(PaginatorComponent, {
    imports: [translocoTestingModule()],
    componentInputs: { currentPage, totalPages },
    on: { pageChange },
  });
  return { fixture, pageChange };
}

describe('PaginatorComponent', () => {
  it('should create', async () => {
    const { fixture } = await setup(1, 5);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should disable prev button on first page', async () => {
    await setup(1, 5);
    const prev = screen.getByRole('button', { name: /prev|anterior|‹|«/i });
    expect(prev).toBeDisabled();
  });

  it('should disable next button on last page', async () => {
    await setup(5, 5);
    const next = screen.getByRole('button', { name: /next|siguiente|›|»/i });
    expect(next).toBeDisabled();
  });

  it('should emit pageChange on next click', async () => {
    const { pageChange } = await setup(2, 5);
    const next = screen.getByRole('button', { name: /next|siguiente|›|»/i });
    await userEvent.click(next);
    expect(pageChange).toHaveBeenCalledWith(3);
  });

  it('should emit pageChange on prev click', async () => {
    const { pageChange } = await setup(3, 5);
    const prev = screen.getByRole('button', { name: /prev|anterior|‹|«/i });
    await userEvent.click(prev);
    expect(pageChange).toHaveBeenCalledWith(2);
  });

  it('should mark the active page button with aria-current="page"', async () => {
    await setup(3, 5);
    const activeBtn = screen.getByRole('button', { name: '3' });
    expect(activeBtn).toHaveAttribute('aria-current', 'page');
  });
});
