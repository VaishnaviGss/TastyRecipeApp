import { useColorScheme as useNWColorScheme } from "nativewind";
import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { Appearance, useColorScheme } from "react-native";

interface ThemeContextValue {
  colorScheme: "light" | "dark";
  toggleColorScheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: ReactNode }) => {
  const system = useColorScheme() || Appearance.getColorScheme() || "light";
  const [scheme, setScheme] = useState<"light" | "dark">(
    system === "dark" ? "dark" : "light"
  );
  const { setColorScheme } = useNWColorScheme();
  const toggleColorScheme = () =>
    setScheme((prev) => (prev === "dark" ? "light" : "dark"));

  useEffect(() => {
    setColorScheme(scheme);
  }, [scheme, setColorScheme]);

  return (
    <ThemeContext.Provider value={{ colorScheme: scheme, toggleColorScheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
};
