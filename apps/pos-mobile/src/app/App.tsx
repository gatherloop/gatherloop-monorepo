import {
  AccessRequirement,
  DEFAULT_TRANSACTION_STATISTIC_PRESET,
  DEFAULT_EXPENSE_STATISTIC_PRESET,
  DEFAULT_EXPENSE_STATISTIC_VIEW,
  getDateRangeForPreset,
  getStoredAuthToken,
  getStoredUserInfo,
  registerAuthTokenInterceptor,
  subscribeToStoredUserInfo,
  UserInfo,
  UserInfoProvider,
} from '@gatherloop-pos/ui';
import {
  CategoryList,
  CategoryCreate,
  CategoryUpdate,
  GameList,
  GameCreate,
  GameUpdate,
  GameCategoryList,
  GameCategoryCreate,
  GameCategoryUpdate,
  MaterialList,
  MaterialCreate,
  MaterialUpdate,
  WalletList,
  WalletCreate,
  WalletUpdate,
  ProductList,
  ProductCreate,
  ProductUpdate,
  VariantList,
  RecipeList,
  RecipeDetail,
  VariantCreate,
  VariantUpdate,
  BudgetList,
  BudgetCreate,
  BudgetUpdate,
  OperationalHours,
  RoleList,
  RoleCreate,
  RoleUpdate,
  UserList,
  UserCreate,
  UserUpdate,
  WalletTransferList,
  WalletTransferCreate,
  TransactionList,
  TransactionCreate,
  TransactionUpdate,
  TransactionDetail,
  ExpenseList,
  ExpenseCreate,
  ExpenseUpdate,
  DashboardApp,
  AuthLogin,
  CalculationList,
  CalculationCreate,
  CalculationUpdate,
  CouponList,
  CouponCreate,
  CouponUpdate,
  TicketList,
  TicketCreate,
  TicketUpdate,
  RentalList,
  RentalCheckin,
  RentalCheckout,
  SupplierList,
  SupplierCreate,
  SupplierUpdate,
  ProfileUpdate,
  TableUpdate,
  TableCreate,
  TableList,
  StockCheckUpdate,
  StockCheckCreate,
  StockCheckList,
  StockCheckPurchaseList,
  PageAccess,
} from '@gatherloop-pos/ui/pos';
import { RootProvider } from '@gatherloop-pos/provider';
import {
  createNavigationContainerRef,
  NavigationContainer,
} from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { ReactNode, useEffect, useState } from 'react';

export type RootStackParamList = {
  authLogin: undefined;
  dashboard: undefined;
  categoryList: undefined;
  categoryCreate: undefined;
  categoryUpdate: { categoryId: number };
  gameList: undefined;
  gameCreate: undefined;
  gameUpdate: { gameId: number };
  gameCategoryList: undefined;
  gameCategoryCreate: undefined;
  gameCategoryUpdate: { gameCategoryId: number };
  couponList: undefined;
  couponCreate: undefined;
  couponUpdate: { couponId: number };
  ticketList: undefined;
  ticketCreate: undefined;
  ticketUpdate: { ticketId: number };
  materialList: undefined;
  materialCreate: undefined;
  materialUpdate: { materialId: number };
  supplierList: undefined;
  supplierCreate: undefined;
  supplierUpdate: { supplierId: number };
  profileUpdate: undefined;
  walletList: undefined;
  walletCreate: undefined;
  walletUpdate: { walletId: number };
  walletTransferList: { walletId: number };
  walletTransferCreate: { walletId: number };
  productList: undefined;
  productCreate: undefined;
  productUpdate: { productId: number };
  variantList: undefined;
  recipeList: undefined;
  recipeDetail: { variantId: number };
  variantCreate: { productId: number };
  variantUpdate: { productId: number; variantId: number };
  budgetList: undefined;
  budgetCreate: undefined;
  budgetUpdate: { budgetId: number };
  operationalHours: undefined;
  roleList: undefined;
  roleCreate: undefined;
  roleUpdate: { roleId: number };
  userList: undefined;
  userCreate: undefined;
  userUpdate: { userId: number };
  transactionList: undefined;
  transactionCreate: undefined;
  transactionUpdate: { transactionId: number };
  transactionDetail: { transactionId: number };
  transactionPrint: { transactionId: number };
  expenseList: undefined;
  expenseCreate: undefined;
  expenseUpdate: { expenseId: number };
  calculationList: undefined;
  calculationCreate: undefined;
  calculationUpdate: { calculationId: number };
  rentalList: undefined;
  rentalCheckin: undefined;
  rentalCheckout: undefined;
  stockCheckList: undefined;
  stockCheckCreate: undefined;
  stockCheckUpdate: { stockCheckId: number };
  stockCheckPurchaseList: { stockCheckId: number };
  tableList: undefined;
  tableCreate: undefined;
  tableUpdate: { tableId: number };
};

const Stack = createNativeStackNavigator<RootStackParamList>();

const navigationRef = createNavigationContainerRef<RootStackParamList>();

const resetToLogin = () => {
  if (navigationRef.isReady()) {
    navigationRef.resetRoot({ index: 0, routes: [{ name: 'authLogin' }] });
  }
};

const withAccess =
  <Props,>(
    permission: AccessRequirement,
    renderPage: (props: Props) => ReactNode,
    { isHome }: { isHome?: boolean } = {}
  ) =>
  (props: Props) =>
    (
      <PageAccess permission={permission} isHome={isHome}>
        {renderPage(props)}
      </PageAccess>
    );

export const App = () => {
  const [userInfo, setUserInfo] = useState<UserInfo | null>(null);
  const [initialRouteName, setInitialRouteName] = useState<
    'dashboard' | 'authLogin' | null
  >(null);

  useEffect(() => {
    const unregisterAuthTokenInterceptor =
      registerAuthTokenInterceptor(resetToLogin);
    const unsubscribeFromUserInfo = subscribeToStoredUserInfo(setUserInfo);
    Promise.all([getStoredAuthToken(), getStoredUserInfo()]).then(
      ([token, storedUserInfo]) => {
        setUserInfo(storedUserInfo);
        setInitialRouteName(token ? 'dashboard' : 'authLogin');
      }
    );
    return () => {
      unregisterAuthTokenInterceptor();
      unsubscribeFromUserInfo();
    };
  }, []);

  if (initialRouteName === null) {
    return null;
  }

  return (
    <NavigationContainer<RootStackParamList>
      ref={navigationRef}
      linking={{
        prefixes: ['/'],
        config: {
          initialRouteName,
          screens: {
            stockCheckList: 'stock-checks',
            stockCheckCreate: 'stock-checks/create',
            stockCheckUpdate: {
              path: 'stock-checks/:stockCheckId/edit',
              parse: {
                stockCheckId: (stockCheckId) => parseInt(stockCheckId),
              },
            },
            stockCheckPurchaseList: {
              path: 'stock-checks/:stockCheckId/purchase-list',
              parse: {
                stockCheckId: (stockCheckId) => parseInt(stockCheckId),
              },
            },
            tableList: 'tables',
            tableCreate: 'tables/create',
            tableUpdate: {
              path: 'tables/:tableId',
              parse: {
                tableId: (tableId) => parseInt(tableId),
              },
            },
            productList: 'products',
            productCreate: 'products/create',
            productUpdate: {
              path: 'products/:productId',
              parse: {
                productId: (productId) => parseInt(productId),
              },
            },
            authLogin: 'auth/login',
            dashboard: '',
            categoryList: 'categories',
            categoryCreate: 'categories/create',
            categoryUpdate: {
              path: 'categories/:categoryId',
              parse: {
                categoryId: (categoryId) => parseInt(categoryId),
              },
            },
            gameList: 'games',
            gameCreate: 'games/create',
            gameUpdate: {
              path: 'games/:gameId',
              parse: {
                gameId: (gameId) => parseInt(gameId),
              },
            },
            gameCategoryList: 'game-categories',
            gameCategoryCreate: 'game-categories/create',
            gameCategoryUpdate: {
              path: 'game-categories/:gameCategoryId',
              parse: {
                gameCategoryId: (gameCategoryId) => parseInt(gameCategoryId),
              },
            },
            couponList: 'coupons',
            couponCreate: 'coupons/create',
            couponUpdate: {
              path: 'coupons/:couponId',
              parse: {
                couponId: (couponId) => parseInt(couponId),
              },
            },
            ticketList: 'tickets',
            ticketCreate: 'tickets/create',
            ticketUpdate: {
              path: 'tickets/:ticketId',
              parse: {
                ticketId: (ticketId) => parseInt(ticketId),
              },
            },
            materialList: 'materials',
            materialCreate: 'materials/create',
            materialUpdate: {
              path: 'materials/:materialId',
              parse: {
                materialId: (materialId) => parseInt(materialId),
              },
            },
            profileUpdate: 'profile',
            supplierList: 'suppliers',
            supplierCreate: 'suppliers/create',
            supplierUpdate: {
              path: 'suppliers/:supplierId',
              parse: {
                supplierId: (supplierId) => parseInt(supplierId),
              },
            },
            walletList: 'wallets',
            walletCreate: 'wallets/create',
            walletUpdate: {
              path: 'wallets/:walletId',
              parse: {
                walletId: (walletId) => parseInt(walletId),
              },
            },
            walletTransferList: {
              path: 'wallets/:walletId/transfers',
              parse: {
                walletId: (walletId) => parseInt(walletId),
              },
            },
            walletTransferCreate: {
              path: 'wallets/:walletId/transfers/create',
              parse: {
                walletId: (walletId) => parseInt(walletId),
              },
            },
            variantList: 'variants',
            recipeList: 'recipes',
            recipeDetail: {
              path: 'recipes/:variantId',
              parse: {
                variantId: (variantId) => parseInt(variantId),
              },
            },
            variantCreate: 'variants/create',
            variantUpdate: {
              path: 'variants/:variantId',
              parse: {
                variantId: (variantId) => parseInt(variantId),
              },
            },
            budgetList: 'budgets',
            budgetCreate: 'budgets/create',
            budgetUpdate: {
              path: 'budgets/:budgetId',
              parse: {
                budgetId: (budgetId) => parseInt(budgetId),
              },
            },
            operationalHours: 'operational-hours',
            roleList: 'roles',
            roleCreate: 'roles/create',
            roleUpdate: {
              path: 'roles/:roleId',
              parse: {
                roleId: (roleId) => parseInt(roleId),
              },
            },
            userList: 'users',
            userCreate: 'users/create',
            userUpdate: {
              path: 'users/:userId',
              parse: {
                userId: (userId) => parseInt(userId),
              },
            },
            transactionList: 'transactions',
            transactionCreate: 'transactions/create',
            transactionUpdate: {
              path: 'transactions/:transactionId',
              parse: {
                transactionId: (transactionId) => parseInt(transactionId),
              },
            },
            transactionDetail: {
              path: 'transactions/:transactionId/detail',
              parse: {
                transactionId: (transactionId) => parseInt(transactionId),
              },
            },
            transactionPrint: {
              path: 'transactions/:transactionId/print',
              parse: {
                transactionId: (transactionId) => parseInt(transactionId),
              },
            },
            expenseList: 'expenses',
            expenseCreate: 'expenses/create',
            expenseUpdate: {
              path: 'expenses/:expenseId',
              parse: {
                expenseId: (expenseId) => parseInt(expenseId),
              },
            },
            calculationList: 'calculations',
            calculationCreate: 'calculations/create',
            calculationUpdate: {
              path: 'calculations/:calculationId',
              parse: {
                calculationId: (calculationId) => parseInt(calculationId),
              },
            },
            rentalList: 'rentals',
            rentalCheckin: 'rentals/checkin',
            rentalCheckout: 'rentals/checkout',
          },
        },
      }}
    >
      <RootProvider>
        <UserInfoProvider userInfo={userInfo}>
          <Stack.Navigator
            initialRouteName={initialRouteName}
            screenOptions={{ header: () => null }}
          >
            <Stack.Screen
              name="authLogin"
              component={AuthLogin}
              options={{ title: 'Login' }}
            />
            <Stack.Screen
              name="dashboard"
              children={withAccess(
                'dashboard.view',
                () => {
                  const defaultTransactionRange = getDateRangeForPreset(
                    DEFAULT_TRANSACTION_STATISTIC_PRESET
                  );
                  const defaultExpenseRange = getDateRangeForPreset(
                    DEFAULT_EXPENSE_STATISTIC_PRESET
                  );
                  return (
                    <DashboardApp
                      transactionStatisticListParams={{
                        transactionStatistics: [],
                        preset: DEFAULT_TRANSACTION_STATISTIC_PRESET,
                        groupBy: defaultTransactionRange.groupBy,
                        startDate: defaultTransactionRange.startDate,
                        endDate: defaultTransactionRange.endDate,
                      }}
                      expenseStatisticListParams={{
                        expenseStatistics: [],
                        view: DEFAULT_EXPENSE_STATISTIC_VIEW,
                        preset: DEFAULT_EXPENSE_STATISTIC_PRESET,
                        groupBy: defaultExpenseRange.groupBy,
                        startDate: defaultExpenseRange.startDate,
                        endDate: defaultExpenseRange.endDate,
                      }}
                      expenseRevenueStatisticListParams={{
                        transactionStatistics: [],
                        preset: DEFAULT_EXPENSE_STATISTIC_PRESET,
                        groupBy: defaultExpenseRange.groupBy,
                        startDate: defaultExpenseRange.startDate,
                        endDate: defaultExpenseRange.endDate,
                      }}
                    />
                  );
                },
                { isHome: true }
              )}
              options={{ title: 'Dashboard' }}
            />
            <Stack.Screen
              name="categoryList"
              children={withAccess(
                'category.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'categoryList'
                  >
                ) => (
                  <CategoryList categoryListParams={{ categories: [] }} />
                )
              )}
            />
            <Stack.Screen
              name="categoryCreate"
              children={withAccess('category.create', () => (
                <CategoryCreate />
              ))}
            />
            <Stack.Screen
              name="categoryUpdate"
              children={withAccess(
                'category.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'categoryUpdate'
                  >
                ) => (
                  <CategoryUpdate
                    categoryUpdateParams={{
                      category: null,
                      categoryId: props.route.params?.categoryId,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="gameList"
              children={withAccess(
                'game.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'gameList'
                  >
                ) => (
                  <GameList gameListParams={{ games: [], totalItem: 0 }} />
                )
              )}
            />
            <Stack.Screen
              name="gameCreate"
              children={withAccess(
                'game.create',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'gameCreate'
                  >
                ) => (
                  <GameCreate gameCreateParams={{ gameCategories: [] }} />
                )
              )}
            />
            <Stack.Screen
              name="gameUpdate"
              children={withAccess(
                'game.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'gameUpdate'
                  >
                ) => (
                  <GameUpdate
                    gameUpdateParams={{
                      game: null,
                      gameId: props.route.params.gameId,
                      gameCategories: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="gameCategoryList"
              children={withAccess(
                'game_category.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'gameCategoryList'
                  >
                ) => (
                  <GameCategoryList gameCategoryListParams={{ gameCategories: [] }} />
                )
              )}
            />
            <Stack.Screen
              name="gameCategoryCreate"
              children={withAccess('game_category.create', () => (
                <GameCategoryCreate />
              ))}
            />
            <Stack.Screen
              name="gameCategoryUpdate"
              children={withAccess(
                'game_category.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'gameCategoryUpdate'
                  >
                ) => (
                  <GameCategoryUpdate
                    gameCategoryUpdateParams={{
                      gameCategory: null,
                      gameCategoryId: props.route.params?.gameCategoryId,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="couponList"
              children={withAccess(
                'coupon.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'couponList'
                  >
                ) => (
                  <CouponList couponListParams={{ coupons: [] }} />
                )
              )}
            />
            <Stack.Screen
              name="couponCreate"
              children={withAccess('coupon.create', () => (
                <CouponCreate />
              ))}
            />
            <Stack.Screen
              name="couponUpdate"
              children={withAccess(
                'coupon.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'couponUpdate'
                  >
                ) => (
                  <CouponUpdate
                    couponUpdateParams={{
                      coupon: null,
                      couponId: props.route.params?.couponId,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="ticketList"
              children={withAccess(
                'ticket.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'ticketList'
                  >
                ) => (
                  <TicketList ticketListParams={{ tickets: [] }} />
                )
              )}
            />
            <Stack.Screen
              name="ticketCreate"
              children={withAccess('ticket.create', () => (
                <TicketCreate />
              ))}
            />
            <Stack.Screen
              name="ticketUpdate"
              children={withAccess(
                'ticket.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'ticketUpdate'
                  >
                ) => (
                  <TicketUpdate
                    ticketUpdateParams={{
                      ticket: null,
                      ticketId: props.route.params?.ticketId,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="materialList"
              children={withAccess(
                'material.view',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'materialList'
                  >
                ) => (
                  <MaterialList
                    materialListParams={{
                      materials: [],
                      totalItem: 0,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="materialCreate"
              children={withAccess('material.create', () => (
                <MaterialCreate />
              ))}
            />
            <Stack.Screen
              name="materialUpdate"
              children={withAccess(
                'material.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'materialUpdate'
                  >
                ) => (
                  <MaterialUpdate
                    materialUpdateParams={{
                      material: null,
                      materialId: props.route.params?.materialId,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="profileUpdate"
              children={() => (
                <ProfileUpdate profileUpdateParams={{ profile: null }} />
              )}
            />
            <Stack.Screen
              name="supplierList"
              children={withAccess(
                'supplier.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'supplierList'
                  >
                ) => (
                  <SupplierList
                    supplierListParams={{
                      suppliers: [],
                      totalItem: 0,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="supplierCreate"
              children={withAccess('supplier.create', () => (
                <SupplierCreate />
              ))}
            />
            <Stack.Screen
              name="supplierUpdate"
              children={withAccess(
                'supplier.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'supplierUpdate'
                  >
                ) => (
                  <SupplierUpdate
                    supplierUpdateParams={{
                      supplier: null,
                      supplierId: props.route.params?.supplierId,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="walletList"
              children={withAccess(
                'wallet.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'walletList'
                  >
                ) => (
                  <WalletList
                    walletListParams={{
                      wallets: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="walletCreate"
              children={withAccess('wallet.create', () => (
                <WalletCreate />
              ))}
            />
            <Stack.Screen
              name="walletUpdate"
              children={withAccess(
                'wallet.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'walletUpdate'
                  >
                ) => (
                  <WalletUpdate
                    walletUpdateParams={{
                      wallet: null,
                      walletId: props.route.params?.walletId,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="walletTransferList"
              children={withAccess(
                'wallet.view',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'walletTransferList'
                  >
                ) => (
                  <WalletTransferList
                    walletDetailParams={{
                      wallet: null,
                      walletId: props.route.params.walletId,
                    }}
                    walletTransferListParams={{
                      walletId: props.route.params.walletId,
                      walletTransfers: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="walletTransferCreate"
              children={withAccess(
                'wallet.transfer',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'walletTransferCreate'
                  >
                ) => (
                  <WalletTransferCreate
                    walletTransferCreateParams={{
                      fromWalletId: props.route.params.walletId,
                      wallets: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="productList"
              children={withAccess(
                'product.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'productList'
                  >
                ) => (
                  <ProductList
                    productListParams={{
                      products: [],
                      totalItem: 0,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="productCreate"
              children={withAccess(
                'product.create',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'productCreate'
                  >
                ) => (
                  <ProductCreate productCreateParams={{ categories: [] }} />
                )
              )}
            />
            <Stack.Screen
              name="productUpdate"
              children={withAccess(
                'product.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'productUpdate'
                  >
                ) => (
                  <ProductUpdate
                    productUpdateParams={{
                      categories: [],
                      product: null,
                      productId: props.route.params.productId,
                      variants: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="variantList"
              children={withAccess(
                'product.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'variantList'
                  >
                ) => (
                  <VariantList
                    variantListParams={{
                      variants: [],
                      totalItem: 0,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="recipeList"
              children={withAccess(
                'recipe.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'recipeList'
                  >
                ) => (
                  <RecipeList
                    variantListParams={{
                      variants: [],
                      totalItem: 0,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="recipeDetail"
              children={withAccess(
                'recipe.view',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'recipeDetail'
                  >
                ) => (
                  <RecipeDetail
                    recipeDetailParams={{
                      variantId: props.route.params.variantId,
                      variant: null,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="variantCreate"
              children={withAccess(
                'product.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'variantCreate'
                  >
                ) => (
                  <VariantCreate
                    variantCreateParams={{
                      product: null,
                      productId: props.route.params.productId,
                    }}
                    materialListParam={{
                      materials: [],
                      totalItem: 0,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="variantUpdate"
              children={withAccess(
                'product.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'variantUpdate'
                  >
                ) => (
                  <VariantUpdate
                    variantUpdateParams={{
                      product: null,
                      variant: null,
                      variantId: props.route.params?.variantId,
                      productId: props.route.params?.productId,
                    }}
                    materialListParams={{
                      materials: [],
                      totalItem: 0,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="budgetList"
              children={withAccess(
                'budget.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'budgetList'
                  >
                ) => (
                  <BudgetList budgetListParams={{ budgets: [] }} />
                )
              )}
            />
            <Stack.Screen
              name="budgetCreate"
              children={withAccess('budget.create', () => (
                <BudgetCreate />
              ))}
            />
            <Stack.Screen
              name="budgetUpdate"
              children={withAccess(
                'budget.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'budgetUpdate'
                  >
                ) => (
                  <BudgetUpdate
                    budgetUpdateParams={{
                      budget: null,
                      budgetId: props.route.params?.budgetId,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="operationalHours"
              children={withAccess('operational_hours.view', () => (
                <OperationalHours
                  operationalHoursUpdateParams={{ operationalHours: null }}
                />
              ))}
            />
            <Stack.Screen
              name="roleList"
              children={withAccess(
                'super_admin',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'roleList'
                  >
                ) => (
                  <RoleList roleListParams={{ roles: [] }} />
                )
              )}
            />
            <Stack.Screen
              name="roleCreate"
              children={withAccess('super_admin', () => (
                <RoleCreate />
              ))}
            />
            <Stack.Screen
              name="roleUpdate"
              children={withAccess(
                'super_admin',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'roleUpdate'
                  >
                ) => (
                  <RoleUpdate
                    roleUpdateParams={{
                      role: null,
                      roleId: props.route.params?.roleId,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="userList"
              children={withAccess(
                'super_admin',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'userList'
                  >
                ) => (
                  <UserList userListParams={{ users: [] }} />
                )
              )}
            />
            <Stack.Screen
              name="userCreate"
              children={withAccess('super_admin', () => (
                <UserCreate userCreateParams={{ roles: [] }} />
              ))}
            />
            <Stack.Screen
              name="userUpdate"
              children={withAccess(
                'super_admin',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'userUpdate'
                  >
                ) => (
                  <UserUpdate
                    userUpdateParams={{
                      user: null,
                      roles: [],
                      userId: props.route.params?.userId,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="transactionList"
              children={withAccess(
                'transaction.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'transactionList'
                  >
                ) => (
                  <TransactionList
                    transactionListParams={{
                      transactions: [],
                      totalItem: 0,
                      wallets: [],
                    }}
                    transactionPayParams={{ wallets: [] }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="transactionCreate"
              children={withAccess(
                'transaction.create',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'transactionCreate'
                  >
                ) => (
                  <TransactionCreate
                    transactionItemSelectParams={{
                      products: [],
                      totalItem: 0,
                    }}
                    transactionPayParams={{
                      wallets: [],
                    }}
                    couponListParams={{
                      coupons: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="transactionUpdate"
              children={withAccess(
                'transaction.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'transactionUpdate'
                  >
                ) => (
                  <TransactionUpdate
                    transactionItemSelectParams={{
                      products: [],
                      totalItem: 0,
                    }}
                    transactionUpdateParams={{
                      transaction: null,
                      transactionId: props.route.params.transactionId,
                    }}
                    transactionPayParams={{
                      wallets: [],
                    }}
                    couponListParams={{
                      coupons: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="transactionDetail"
              children={withAccess(
                'transaction.view',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'transactionDetail'
                  >
                ) => (
                  <TransactionDetail
                    transactionDetailParams={{
                      transaction: null,
                      transactionId: props.route.params.transactionId,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="expenseList"
              children={withAccess(
                'expense.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'expenseList'
                  >
                ) => (
                  <ExpenseList
                    expenseListParams={{
                      expenses: [],
                      budgets: [],
                      totalItem: 0,
                      wallets: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="expenseCreate"
              children={withAccess(
                'expense.create',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'expenseCreate'
                  >
                ) => (
                  <ExpenseCreate
                    expenseCreateParams={{
                      budgets: [],
                      wallets: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="expenseUpdate"
              children={withAccess(
                'expense.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'expenseUpdate'
                  >
                ) => (
                  <ExpenseUpdate
                    expenseUpdateParams={{
                      budgets: [],
                      expense: null,
                      expenseId: props.route.params.expenseId,
                      wallets: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="calculationList"
              children={withAccess(
                'calculation.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'calculationList'
                  >
                ) => (
                  <CalculationList
                    calculationListParams={{
                      calculations: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="calculationCreate"
              children={withAccess(
                'calculation.create',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'calculationCreate'
                  >
                ) => (
                  <CalculationCreate
                    calculationCreateParams={{ wallets: [] }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="calculationUpdate"
              children={withAccess(
                'calculation.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'calculationUpdate'
                  >
                ) => (
                  <CalculationUpdate
                    calculationUpdateParams={{
                      calculation: null,
                      calculationId: props.route.params.calculationId,
                      wallets: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="rentalList"
              children={withAccess(
                'rental.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'rentalList'
                  >
                ) => (
                  <RentalList
                    rentalListParams={{ rentals: [], totalItem: 0 }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="rentalCheckin"
              children={withAccess(
                'rental.checkin',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'rentalCheckin'
                  >
                ) => (
                  <RentalCheckin
                    transactionItemSelectParams={{ products: [], totalItem: 0 }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="rentalCheckout"
              children={withAccess(
                'rental.checkout',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'rentalCheckout'
                  >
                ) => (
                  <RentalCheckout
                    rentalListParams={{ rentals: [], totalItem: 0 }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="stockCheckList"
              children={withAccess(
                'stock_check.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'stockCheckList'
                  >
                ) => (
                  <StockCheckList
                    stockCheckListParams={{
                      stockChecks: [],
                      totalItem: 0,
                      itemPerPage: 10,
                      orderBy: 'desc',
                      page: 1,
                      sortBy: 'created_at',
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="stockCheckCreate"
              children={withAccess(
                'stock_check.create',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'stockCheckCreate'
                  >
                ) => (
                  <StockCheckCreate stockCheckCreateParams={{ items: [] }} />
                )
              )}
            />
            <Stack.Screen
              name="stockCheckUpdate"
              children={withAccess(
                'stock_check.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'stockCheckUpdate'
                  >
                ) => (
                  <StockCheckUpdate
                    stockCheckUpdateParams={{
                      stockCheckId: props.route.params.stockCheckId,
                      stockCheck: null,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="stockCheckPurchaseList"
              children={withAccess(
                'stock_check.view',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'stockCheckPurchaseList'
                  >
                ) => (
                  <StockCheckPurchaseList
                    purchaseListGetParams={{
                      stockCheckId: props.route.params.stockCheckId,
                      purchaseList: null,
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="tableList"
              children={withAccess(
                'table.view',
                (
                  _props: NativeStackScreenProps<
                    RootStackParamList,
                    'tableList'
                  >
                ) => (
                  <TableList
                    tableListParams={{
                      tables: [],
                    }}
                  />
                )
              )}
            />
            <Stack.Screen
              name="tableCreate"
              children={withAccess('table.create', () => (
                <TableCreate />
              ))}
            />
            <Stack.Screen
              name="tableUpdate"
              children={withAccess(
                'table.update',
                (
                  props: NativeStackScreenProps<
                    RootStackParamList,
                    'tableUpdate'
                  >
                ) => (
                  <TableUpdate
                    tableUpdateParams={{
                      table: null,
                      tableId: props.route.params.tableId,
                    }}
                  />
                )
              )}
            />
          </Stack.Navigator>
        </UserInfoProvider>
      </RootProvider>
    </NavigationContainer>
  );
};

export default App;
