/* eslint-disable */
import * as Router from 'expo-router';

export * from 'expo-router';

declare module 'expo-router' {
  export namespace ExpoRouter {
    export interface __routes<T extends string | object = string> {
      hrefInputParams: { pathname: Router.RelativePathString, params?: Router.UnknownInputParams } | { pathname: Router.ExternalPathString, params?: Router.UnknownInputParams } | { pathname: `/`; params?: Router.UnknownInputParams; } | { pathname: `/_sitemap`; params?: Router.UnknownInputParams; } | { pathname: `/components/Post`; params?: Router.UnknownInputParams; } | { pathname: `/db/databaseHandler`; params?: Router.UnknownInputParams; } | { pathname: `/db/feedhandler`; params?: Router.UnknownInputParams; } | { pathname: `/modules/rss`; params?: Router.UnknownInputParams; } | { pathname: `/pages/addFeed`; params?: Router.UnknownInputParams; };
      hrefOutputParams: { pathname: Router.RelativePathString, params?: Router.UnknownOutputParams } | { pathname: Router.ExternalPathString, params?: Router.UnknownOutputParams } | { pathname: `/`; params?: Router.UnknownOutputParams; } | { pathname: `/_sitemap`; params?: Router.UnknownOutputParams; } | { pathname: `/components/Post`; params?: Router.UnknownOutputParams; } | { pathname: `/db/databaseHandler`; params?: Router.UnknownOutputParams; } | { pathname: `/db/feedhandler`; params?: Router.UnknownOutputParams; } | { pathname: `/modules/rss`; params?: Router.UnknownOutputParams; } | { pathname: `/pages/addFeed`; params?: Router.UnknownOutputParams; };
      href: Router.RelativePathString | Router.ExternalPathString | `/${`?${string}` | `#${string}` | ''}` | `/_sitemap${`?${string}` | `#${string}` | ''}` | `/components/Post${`?${string}` | `#${string}` | ''}` | `/db/databaseHandler${`?${string}` | `#${string}` | ''}` | `/db/feedhandler${`?${string}` | `#${string}` | ''}` | `/modules/rss${`?${string}` | `#${string}` | ''}` | `/pages/addFeed${`?${string}` | `#${string}` | ''}` | { pathname: Router.RelativePathString | Router.ExternalPathString | `/` | `/_sitemap` | `/components/Post` | `/db/databaseHandler` | `/db/feedhandler` | `/modules/rss` | `/pages/addFeed`; params?: Router.UnknownInputParams; };
    }
  }
}
