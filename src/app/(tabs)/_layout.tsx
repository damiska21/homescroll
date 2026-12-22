import { NativeTabs } from "expo-router/native-tabs";
import React from "react";

export default function TabLayout() {
  return (
    <NativeTabs>
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Label>Home</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          sf={{ default: "house", selected: "house.fill" }}
          md="home"
        />
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="addFeed">
        <NativeTabs.Trigger.Label>Your Feeds</NativeTabs.Trigger.Label>
        <NativeTabs.Trigger.Icon
          /* sf={{ default: "news", selected: "house.fill" }} #todo dopsat ios*/
          md="news"
        />
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
