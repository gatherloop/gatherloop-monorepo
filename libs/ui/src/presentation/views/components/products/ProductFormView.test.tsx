import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ProductForm } from '../../../../domain';
import {
  ProductFormView,
  ProductFormViewProps,
  productCreateFormResolver,
} from './ProductFormView';

const defaultValues: ProductForm = {
  name: 'Es Kopi Susu',
  description: '',
  recipe: '',
  categoryId: 1,
  imageUrl: 'https://placehold.jp/120x120.png',
  options: [],
  saleType: 'purchase',
  status: 'published',
  availabilityTracking: 'none',
  materials: [],
};

const baseProps: ProductFormViewProps = {
  variant: { type: 'loaded' },
  defaultValues,
  resolver: productCreateFormResolver,
  variants: [],
  onSubmit: jest.fn(),
  categorySelectOptions: [{ label: 'Beverages', value: 1 }],
  isSubmitDisabled: false,
  isSubmitting: false,
  MaterialList: () => null,
};

describe('ProductFormView', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('menu card visibility', () => {
    const withOptions = (
      options: ProductForm['options']
    ): ProductFormViewProps => ({
      ...baseProps,
      defaultValues: { ...defaultValues, options },
    });

    const flavour = {
      name: 'Flavour',
      values: [{ name: 'Original' }, { name: 'Gula Aren' }],
    };
    const temperature = {
      name: 'Temperature',
      values: [{ name: 'Iced' }, { name: 'Hot' }],
    };

    it('labels each option switch "Show on menu card"', () => {
      render(
        <ProductFormView
          {...withOptions([
            { ...flavour, showOnMenuCard: true },
            { ...temperature, showOnMenuCard: false },
          ])}
        />
      );

      const switches = screen.getAllByRole('switch', {
        name: 'Show on menu card',
      });
      expect(switches.map((s) => s.getAttribute('aria-checked'))).toEqual([
        'true',
        'false',
      ]);
    });

    it('previews only the options switched on', () => {
      render(
        <ProductFormView
          {...withOptions([
            { ...flavour, showOnMenuCard: true },
            { ...temperature, showOnMenuCard: false },
          ])}
        />
      );

      const preview = screen.getByLabelText('Menu card preview');
      expect(within(preview).getByText('Gula Aren')).toBeTruthy();
      expect(within(preview).queryByText('Iced')).toBeNull();
    });

    it('says nothing is shown when every option is switched off', () => {
      render(
        <ProductFormView
          {...withOptions([{ ...flavour, showOnMenuCard: false }])}
        />
      );

      expect(
        screen.getByText(
          'No options shown on the menu card. Guests see only the product name.'
        )
      ).toBeTruthy();
    });

    it('updates the preview when an option is switched on', async () => {
      const user = userEvent.setup();
      render(
        <ProductFormView
          {...withOptions([{ ...flavour, showOnMenuCard: false }])}
        />
      );

      await user.click(
        screen.getByRole('switch', { name: 'Show on menu card' })
      );

      const preview = screen.getByLabelText('Menu card preview');
      expect(within(preview).getByText('Gula Aren')).toBeTruthy();
    });

    it('adds new options hidden from the menu card', async () => {
      const user = userEvent.setup();
      render(<ProductFormView {...withOptions([])} />);

      await user.click(screen.getByRole('button', { name: 'Create Option' }));

      expect(
        screen
          .getByRole('switch', { name: 'Show on menu card' })
          .getAttribute('aria-checked')
      ).toBe('false');
    });
  });

  it('renders all three availability tracking options', () => {
    render(<ProductFormView {...baseProps} />);

    expect(screen.getByRole('option', { name: 'None' })).toBeTruthy();
    expect(
      screen.getByRole('option', { name: 'Shared across variants' })
    ).toBeTruthy();
    expect(screen.getByRole('option', { name: 'Per variant' })).toBeTruthy();
  });

  it('does not show the confirmation when the selected value does not change', async () => {
    const user = userEvent.setup();
    render(<ProductFormView {...baseProps} />);

    await user.click(screen.getByRole('option', { name: 'None' }));

    expect(screen.queryByText('Change availability tracking?')).toBeNull();
  });

  it('shows the confirmation when the availability tracking value changes', async () => {
    const user = userEvent.setup();
    render(<ProductFormView {...baseProps} />);

    await user.click(
      screen.getByRole('option', { name: 'Shared across variants' })
    );

    expect(screen.getByText('Change availability tracking?')).toBeTruthy();
  });

  it('reverts to the previous value when the confirmation is cancelled', async () => {
    const user = userEvent.setup();
    render(<ProductFormView {...baseProps} />);

    await user.click(screen.getByRole('option', { name: 'Per variant' }));
    expect(screen.getByText('Change availability tracking?')).toBeTruthy();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByText('Change availability tracking?')).toBeNull();

    await user.click(
      screen.getByRole('option', { name: 'Shared across variants' })
    );
    expect(screen.getByText('Change availability tracking?')).toBeTruthy();
  });

  it('adopts the new value as the baseline once the confirmation is accepted', async () => {
    const user = userEvent.setup();
    render(<ProductFormView {...baseProps} />);

    await user.click(screen.getByRole('option', { name: 'Per variant' }));
    await user.click(screen.getByRole('button', { name: 'Change' }));
    expect(screen.queryByText('Change availability tracking?')).toBeNull();

    await user.click(screen.getByRole('option', { name: 'Per variant' }));
    expect(screen.queryByText('Change availability tracking?')).toBeNull();
  });
});
