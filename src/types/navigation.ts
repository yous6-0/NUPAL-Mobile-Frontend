export type RootStackParamList = {
  Login: undefined;
  Main: undefined;
  About: undefined;
  Contact: undefined;
};

export type MainTabParamList = {
  Dashboard: undefined;
  Chat: undefined;
  CareerHub: undefined;
  Home: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}


