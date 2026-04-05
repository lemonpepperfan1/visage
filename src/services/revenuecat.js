import Purchases from 'react-native-purchases';

const REVENUECAT_API_KEY = process.env.REVENUECAT_API_KEY || '';

export const ENTITLEMENTS = {
  BASIC: 'basic',
  PRO: 'pro',
};

export const PRODUCT_IDS = {
  BASIC: 'com.visage.basic.monthly',
  PRO: 'com.visage.pro.monthly',
};

export const SUBSCRIPTION_TIERS = [
  {
    id: ENTITLEMENTS.BASIC,
    productId: PRODUCT_IDS.BASIC,
    name: 'Basic',
    price: '$7.99',
    period: '/month',
    renders: '10 renders/month',
    features: [
      '10 renders per month',
      'All 6 procedures',
      'Save to camera roll',
      'Standard processing',
    ],
    highlighted: false,
  },
  {
    id: ENTITLEMENTS.PRO,
    productId: PRODUCT_IDS.PRO,
    name: 'Pro',
    price: '$14.99',
    period: '/month',
    renders: 'Unlimited renders',
    features: [
      'Unlimited renders',
      'All 6 procedures',
      'Priority processing',
      'No watermark',
      'Save to camera roll',
      'Access to all future features',
    ],
    highlighted: true,
  },
];

let isConfigured = false;

export const configureRevenueCat = async (userId = null) => {
  if (isConfigured) return;

  try {
    Purchases.configure({ apiKey: REVENUECAT_API_KEY });
    if (userId) {
      await Purchases.logIn(userId);
    }
    isConfigured = true;
  } catch (error) {
    console.warn('RevenueCat configuration error:', error);
  }
};

export const getOfferings = async () => {
  try {
    const offerings = await Purchases.getOfferings();
    return offerings.current;
  } catch (error) {
    console.warn('Error fetching offerings:', error);
    return null;
  }
};

export const purchasePackage = async (pkg) => {
  try {
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return customerInfo;
  } catch (error) {
    if (error.userCancelled) {
      return null;
    }
    throw error;
  }
};

export const restorePurchases = async () => {
  try {
    const customerInfo = await Purchases.restorePurchases();
    return customerInfo;
  } catch (error) {
    throw error;
  }
};

export const getCustomerInfo = async () => {
  try {
    return await Purchases.getCustomerInfo();
  } catch (error) {
    console.warn('Error getting customer info:', error);
    return null;
  }
};

export const hasActiveSubscription = async () => {
  try {
    const customerInfo = await getCustomerInfo();
    if (!customerInfo) return false;

    return (
      customerInfo.entitlements.active[ENTITLEMENTS.PRO] !== undefined ||
      customerInfo.entitlements.active[ENTITLEMENTS.BASIC] !== undefined
    );
  } catch {
    return false;
  }
};

export const getActiveEntitlement = async () => {
  try {
    const customerInfo = await getCustomerInfo();
    if (!customerInfo) return null;

    if (customerInfo.entitlements.active[ENTITLEMENTS.PRO]) {
      return ENTITLEMENTS.PRO;
    }
    if (customerInfo.entitlements.active[ENTITLEMENTS.BASIC]) {
      return ENTITLEMENTS.BASIC;
    }
    return null;
  } catch {
    return null;
  }
};
