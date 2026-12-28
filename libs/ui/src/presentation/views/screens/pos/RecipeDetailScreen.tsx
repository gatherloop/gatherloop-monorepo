import {
  Card,
  H2,
  H3,
  Paragraph,
  ScrollView,
  SizableText,
  XStack,
  YStack,
} from 'tamagui';
import { match } from 'ts-pattern';
import { ErrorView, Layout, LoadingView, Markdown } from '../../components';
import {
  EffectiveMaterial,
  EffectiveMaterialSource,
  Profile,
} from '../../../../domain';

export type RecipeDetailScreenProps = {
  onLogoutPress: () => void;
  currentProfile: Profile | null;
  onRetryButtonPress: () => void;
  variant:
    | { type: 'loading' }
    | { type: 'error' }
    | {
        type: 'loaded';
        productName: string;
        variantName: string;
        optionValues: string[];
        materials: EffectiveMaterial[];
        productRecipe: string;
        variantRecipe: string;
      };
};

const sourceLabels: Record<EffectiveMaterialSource, string> = {
  product: 'Product',
  variant: 'Variant',
  override: 'Overrides product',
};

const sourceThemes: Record<
  EffectiveMaterialSource,
  'gray' | 'blue' | 'orange'
> = {
  product: 'gray',
  variant: 'blue',
  override: 'orange',
};

const formatAmount = (amount: number) =>
  amount.toLocaleString('id', { maximumFractionDigits: 2 });

export const RecipeDetailScreen = (props: RecipeDetailScreenProps) => {
  return (
    <Layout
      title="Recipe"
      showBackButton
      onLogoutPress={props.onLogoutPress}
      currentProfile={props.currentProfile}
    >
      {match(props.variant)
        .with({ type: 'loading' }, () => (
          <LoadingView title="Fetching Recipe..." />
        ))
        .with({ type: 'error' }, () => (
          <ErrorView
            title="Failed to Fetch Recipe"
            subtitle="Please click the retry button to refetch data"
            onRetryButtonPress={props.onRetryButtonPress}
          />
        ))
        .with({ type: 'loaded' }, (recipe) => (
          <ScrollView>
            <YStack gap="$5" paddingBottom="$5">
              <YStack gap="$1">
                <SizableText size="$5" color="$gray10">
                  {recipe.productName}
                </SizableText>
                <H2>{recipe.variantName}</H2>
                {recipe.optionValues.length > 0 && (
                  <SizableText size="$5">
                    {recipe.optionValues.join(' - ')}
                  </SizableText>
                )}
              </YStack>

              <YStack gap="$3">
                <H3>Materials</H3>
                {recipe.materials.length === 0 ? (
                  <Paragraph color="$gray10">No materials yet.</Paragraph>
                ) : (
                  recipe.materials.map(
                    ({ materialId, material, amount, source }) => (
                      <Card key={`${source}-${materialId}`} padding="$3">
                        <XStack
                          accessibilityLabel={material.name}
                          justifyContent="space-between"
                          alignItems="center"
                          gap="$3"
                        >
                          <YStack flex={1} gap="$1">
                            <SizableText size="$6" fontWeight="bold">
                              {material.name}
                            </SizableText>
                            <Card
                              theme={sourceThemes[source]}
                              alignSelf="flex-start"
                              paddingHorizontal="$2"
                              paddingVertical="$1"
                            >
                              <SizableText size="$2">
                                {sourceLabels[source]}
                              </SizableText>
                            </Card>
                          </YStack>
                          <SizableText size="$7" fontWeight="bold">
                            {formatAmount(amount)} {material.unit}
                          </SizableText>
                        </XStack>
                      </Card>
                    )
                  )
                )}
              </YStack>

              {recipe.productRecipe.trim() !== '' && (
                <YStack gap="$2">
                  <H3>Product Recipe</H3>
                  <Markdown content={recipe.productRecipe} />
                </YStack>
              )}
              {recipe.variantRecipe.trim() !== '' && (
                <YStack gap="$2">
                  <H3>Variant Recipe</H3>
                  <Markdown content={recipe.variantRecipe} />
                </YStack>
              )}
              {recipe.productRecipe.trim() === '' &&
                recipe.variantRecipe.trim() === '' && (
                  <Paragraph color="$gray10">
                    No recipe steps written yet.
                  </Paragraph>
                )}
            </YStack>
          </ScrollView>
        ))
        .exhaustive()}
    </Layout>
  );
};
