import type { NavigatorScreenParams } from "@react-navigation/native";
export type Tabs = {
  Feed: undefined;
  Search: undefined;
  Couple: undefined;
  Account: undefined;
};
export type RootStack = {
  Login: undefined;
  Register: undefined;
  Main: NavigatorScreenParams<Tabs> | undefined;
  Compose: { placeId?: number; placeName?: string; edit?: boolean } | undefined;
  CoupleProfile: { publicId: string };
  Answers: undefined;
  Link: undefined;
};
