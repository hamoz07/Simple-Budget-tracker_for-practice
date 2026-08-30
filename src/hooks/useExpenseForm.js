import { useState } from 'react';
import { toast } from 'react-toastify';

export const useExpenseForm = (categories, budgetLimits, setCurrentPage, budLimitInputRef, mainProperties) => {
  const [buttonType, setButtonType] = useState(null);
  const [newExpenseName, setNewExpenseName] = useState("");
  const [newExpenseDescription, setNewExpenseDescription] = useState("");
  const [newExpenseAmount, setNewExpenseAmount] = useState(0);
  const [newExpenseDate, setNewExpenseDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [category, setCategory] = useState("All");
  const [NewCategoryName, setNewCategoryName] = useState("");
  const [loading, setLoading] = useState(false);

  const resetForm = () => {
    setNewExpenseName("");
    setNewExpenseDescription("");
    setNewExpenseAmount(0);
    setCategory("All");
    setNewExpenseDate(new Date().toISOString().split("T")[0]);
  };

  const validate = (name, amount, date) => {
    if (!name.trim() || !amount) return "Please enter expense name and amount";
    if (!date) return "Please select a date";
    const today = new Date().toLocaleDateString("en-CA");
    const valid = new Date(date);
    if (isNaN(valid.getTime())) return "Please enter a valid date";
    if (today < date) return "Expense date cannot be in the future";
    return null;
  };

  const buildExpense = () => {
    const chosenCategory = categories.includes(category) ? category : "Other";
    return {
      id: Date.now(),
      name: newExpenseName,
      description: newExpenseDescription,
      amount: parseFloat(newExpenseAmount),
      category: chosenCategory,
      date: newExpenseDate,
    };
  };

  const prepareAddExpense = () => {
    setLoading(true);
    const error = validate(newExpenseName, newExpenseAmount, newExpenseDate);
    if (error) { toast(error, mainProperties); setLoading(false); return null; }

    if (budgetLimits[category] === 0) {
      toast(`Please set a budget limit for ${category} first!`, mainProperties);
      setCurrentPage("add");
      budLimitInputRef.current?.focus();
      setLoading(false);
      return null;
    }

    return buildExpense();
  };

  return {
    buttonType, setButtonType,
    newExpenseName, setNewExpenseName,
    newExpenseDescription, setNewExpenseDescription,
    newExpenseAmount, setNewExpenseAmount,
    newExpenseDate, setNewExpenseDate,
    category, setCategory,
    NewCategoryName, setNewCategoryName,
    loading, setLoading,
    resetForm,
    validate,
    prepareAddExpense,
  };
};