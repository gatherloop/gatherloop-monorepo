import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MenuBrowseHandler } from './MenuBrowseHandler';
import {
  MockMenuItemQueryRepository,
  MockMenuRepository,
} from '../../../data/mock';
import {
  MenuItemDetailParams,
  MenuItemDetailUsecase,
  MenuListParams,
  MenuListUsecase,
} from '../../../domain';
import { flushPromises } from '../../../utils/testUtils';

const renderHandler = ({
  menuRepository = new MockMenuRepository(),
  menuItemDetailParams = { productId: null } as MenuItemDetailParams,
}: {
  menuRepository?: MockMenuRepository;
  menuItemDetailParams?: MenuItemDetailParams;
} = {}) => {
  const menuListUsecase = new MenuListUsecase(menuRepository, {
    products: [],
    categories: [],
  } as MenuListParams);
  const menuItemDetailUsecase = new MenuItemDetailUsecase(
    menuRepository,
    new MockMenuItemQueryRepository(),
    menuItemDetailParams
  );

  return render(
    <MenuBrowseHandler
      menuListUsecase={menuListUsecase}
      menuItemDetailUsecase={menuItemDetailUsecase}
    />
  );
};

const settle = async () => {
  await act(async () => {
    await flushPromises();
    await flushPromises();
  });
};

describe('MenuBrowseHandler', () => {
  it('shows every product grouped by category with starting prices, without needing a table', async () => {
    renderHandler();

    await settle();

    expect(screen.getByText('Daftar Menu')).toBeTruthy();
    expect(screen.getByText('Es Kopi Susu')).toBeTruthy();
    expect(screen.getByText('Nasi Goreng')).toBeTruthy();
    expect(screen.getByText('Rp 18.000')).toBeTruthy();
    expect(screen.getByText('Rp 25.000')).toBeTruthy();
  });

  it('offers no order history, cart or table controls', async () => {
    renderHandler();

    await settle();

    expect(screen.queryByRole('button', { name: 'Pesanan Saya' })).toBeNull();
    expect(screen.queryByText(/Meja/)).toBeNull();
  });

  it('filters to a single category when its chip is pressed', async () => {
    const user = userEvent.setup();
    renderHandler();
    await settle();

    await user.click(screen.getByRole('button', { name: 'Makanan' }));
    await settle();

    expect(screen.queryByText('Es Kopi Susu')).toBeNull();
    expect(screen.getByText('Nasi Goreng')).toBeTruthy();
  });

  it('opens the item sheet with options but no quantity, note or add-to-cart controls', async () => {
    const user = userEvent.setup();
    renderHandler();
    await settle();

    await user.click(screen.getByText('Es Kopi Susu'));
    await settle();

    expect(screen.getByRole('button', { name: 'Regular' })).toBeTruthy();
    expect(screen.getByText('Pilih varian untuk melihat harga')).toBeTruthy();
    expect(screen.getByText('Pesan dengan memindai QR di meja')).toBeTruthy();
    expect(
      screen.queryByRole('button', { name: /Tambah ke Keranjang/ })
    ).toBeNull();
    expect(screen.queryByRole('textbox', { name: 'Catatan' })).toBeNull();
    expect(screen.queryByText('Jumlah')).toBeNull();
  });

  it('shows the resolved variant price once its options are picked', async () => {
    const user = userEvent.setup();
    renderHandler();
    await settle();

    await user.click(screen.getByText('Es Kopi Susu'));
    await settle();
    await user.click(screen.getByRole('button', { name: 'Large' }));
    await settle();

    expect(screen.queryByText('Pilih varian untuk melihat harga')).toBeNull();
    expect(screen.getByText('Rp 22.000')).toBeTruthy();
  });

  it('shows Stok habis for a sold-out variant', async () => {
    const menuRepository = new MockMenuRepository();
    menuRepository.variants = menuRepository.variants.map((variant) =>
      variant.id === 3 ? { ...variant, isSellable: false } : variant
    );
    const user = userEvent.setup();
    renderHandler({ menuRepository });
    await settle();

    await user.click(screen.getByText('Nasi Goreng'));
    await settle();

    expect(screen.getByText('Stok habis')).toBeTruthy();
  });

  it('opens the item sheet from a deep-linked product id', async () => {
    renderHandler({ menuItemDetailParams: { productId: 1 } });

    await settle();

    expect(screen.getAllByText('Es Kopi Susu')).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Regular' })).toBeTruthy();
  });

  it('shows an error state when the menu fetch fails, and recovers on retry', async () => {
    const user = userEvent.setup();
    const menuRepository = new MockMenuRepository();
    menuRepository.setShouldFail(true);
    renderHandler({ menuRepository });
    await settle();

    expect(screen.getByText('Gagal memuat menu')).toBeTruthy();

    menuRepository.setShouldFail(false);
    await user.click(screen.getByRole('button', { name: 'Retry' }));
    await settle();

    expect(screen.getByText('Es Kopi Susu')).toBeTruthy();
  });
});
