import type { Context } from "react";
import type { TypeLang } from "@/services/translation/types";
import type { TypeRoute, TypeRouteParams, TypeRouterContextValue, TypeRouterProviderProps } from "./types";
import { createContext, useContext, useEffect, useState } from "react";
import { useAuth } from "@/services/auth";
import { ROUTES } from "./routes";
import { buildLocalizedPath, buildRoutePath, getBreadcrumbs, getLangFromPath, resolveRoute } from "./utils";

const RouterContext: Context<TypeRouterContextValue | undefined> =
  import.meta.hot?.data.RouterContext ?? createContext<TypeRouterContextValue | undefined>(undefined);

if (import.meta.hot) {
  import.meta.hot.data.RouterContext = RouterContext;
}

const initialResolved = resolveRoute(window.location.pathname, getLangFromPath(window.location.pathname), false);

if (initialResolved.pathname !== window.location.pathname) {
  window.history.replaceState({}, "", initialResolved.pathname);
}

const INITIAL_STATE: TypeRouterContextValue = {
  history: [initialResolved.pathname],
  lang: getLangFromPath(window.location.pathname),
  route: initialResolved.result?.route || null,
  params: initialResolved.result?.params || {},
  n: () => {},
  breads: () => [],
  routeTitle: () => "",
  refresh: () => {
    window.location.reload();
  },
};

export function RouterProvider({ children }: TypeRouterProviderProps) {
  const { isAuth, isLoading } = useAuth();
  const [paths, setPaths] = useState<string[]>(INITIAL_STATE.history);
  const pathname = paths[paths.length - 1];
  const lang = getLangFromPath(pathname);
  const { result, pathname: resolvedPath } = resolveRoute(pathname, lang, isLoading ? false : isAuth);
  const route = result?.route || null;
  const params = result?.params || {};
  if (!isLoading && resolvedPath !== pathname) {
    setPaths([...paths.slice(0, -1), resolvedPath]);
  }

  const navigate = (name: string, routeParams: TypeRouteParams = {}, language: TypeLang = lang) => {
    const routePath = buildRoutePath(name, routeParams, language);
    if (routePath === null || routePath === undefined) {
      const fallbackRoute = ROUTES.find((routeItem: TypeRoute) => routeItem.name === "404");
      const fallbackPath = fallbackRoute?.paths[language];
      if (fallbackRoute && fallbackPath !== undefined) {
        const nextPath = buildLocalizedPath(fallbackPath, language);
        window.history.pushState({}, "", nextPath);
        setPaths((current) => [...current, nextPath]);
      }
      return;
    }

    const nextPath = buildLocalizedPath(routePath, language);
    window.history.pushState({}, "", nextPath);
    setPaths((current) => [...current, nextPath]);
  };

  const refresh = () => {
    window.location.reload();
  };

  const routeTitle = (title?: string) => {
    const appName = "Oykus";
    if (title) return (window.document.title = `${title} | ${appName}`);
    return (window.document.title = appName);
  };

  const breads = (name: string, language: TypeLang = lang) => getBreadcrumbs(name, language);

  useEffect(() => {
    if (window.document.documentElement.lang !== lang) {
      window.document.documentElement.lang = lang;
    }
  }, [lang]);

  useEffect(() => {
    if (!isLoading && resolvedPath !== window.location.pathname) {
      window.history.replaceState({}, "", resolvedPath);
    }
  }, [isLoading, paths, resolvedPath]);

  useEffect(() => {
    const onPopState = () => {
      const nextPath = window.location.pathname;
      setPaths((current) => [...current, nextPath]);
    };
    window.addEventListener("popstate", onPopState);
    return () => window.removeEventListener("popstate", onPopState);
  }, []);

  return (
    <RouterContext.Provider value={{ route, params, lang, history: paths, breads, n: navigate, routeTitle, refresh }}>
      {children}
    </RouterContext.Provider>
  );
}

export function useRouter(): TypeRouterContextValue {
  const context = useContext(RouterContext);
  if (!context) {
    if (import.meta.hot) {
      return INITIAL_STATE;
    }
    throw new Error("useRouter must be used within RouterProvider");
  }
  return context;
}
