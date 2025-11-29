import { useQuery } from "@tanstack/react-query";
import { mealdb } from "../services/mealdb";

export const useMealCategories = () =>
  useQuery({ queryKey: ["categories"], queryFn: mealdb.categories });

export const useSearchMeals = (query: string) =>
  useQuery({
    enabled: !!query,
    queryKey: ["search", query],
    queryFn: () => mealdb.search(query),
  });

export const useMealsByCategory = (category: string) =>
  useQuery({
    enabled: !!category,
    queryKey: ["category", category],
    queryFn: () => mealdb.filterByCategory(category),
  });

export const useMealDetails = (id?: string) =>
  useQuery({
    enabled: !!id,
    queryKey: ["meal", id],
    queryFn: () => mealdb.lookup(id!),
  });
 
export const useRandomMeal = () =>
  useQuery({ queryKey: ["randomMeal"], queryFn: mealdb.random });
