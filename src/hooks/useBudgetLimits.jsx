import { useState, useMemo, useCallback, useRef, Fragment } from 'react';
import { toast } from 'react-toastify';
import { getLocalStorageData } from '../localstorage';

export const useBudgetLimits = (expenses) => {
  const [budgetLimits, setBudgetLimits] = useState(
    getLocalStorageData("budgetLimits") || { All: 0, Food: 0, Transport: 0, Entertainment: 0, Bills: 0, Other: 0 }
  );
  const [categorybudget, setCategorybudget] = useState("All");
  const [budgetLimitAmount, setBudgetLimitAmount] = useState(0);
  const budLimitInputRef = useRef(null);

  const totalPerCATEGORY = useMemo(() => {
    const totalcat = {};
    expenses.forEach((exp) => {
      totalcat["All"] = (totalcat["All"] || 0) + exp.amount;
      totalcat[exp.category] = (totalcat[exp.category] || 0) + exp.amount;
    });
    return totalcat;
  }, [expenses]);
  console.log(totalPerCATEGORY)

  

  const getPercentUsedView = useMemo((filteredCategories,percentUsedPerCat) => {
    return (
      <Fragment>
        {filteredCategories !== "All" ? (
              <p>
                  Total for {filteredCategories}: 
                  ${totalPerCATEGORY[filteredCategories]?.toFixed(2) ?? "0.00"}
                  {" | "}Percentage Used: {percentUsedPerCat?.toFixed(2)}%
                </p>
              ) : (
                Object.keys(totalPerCATEGORY).map((cat) => (
                  <p key={cat}>{cat} Total: ${totalPerCATEGORY[cat].toFixed(2)}</p>
                ))
            )} 
      </Fragment>
    )

  }, [budgetLimits, totalPerCATEGORY]);

  const createBudgetLimit = (mainProperties) => {
    if (!Object.keys(budgetLimits).includes(categorybudget)) return;
    setBudgetLimits({ ...budgetLimits, [categorybudget]: parseFloat(budgetLimitAmount) });
    toast("budget has been set", mainProperties);
    setCategorybudget("All");
    setBudgetLimitAmount(0);
  };

  return {
    budgetLimits,
    totalPerCATEGORY,
    getPercentUsedView,
    categorybudget, setCategorybudget,
    budgetLimitAmount, setBudgetLimitAmount,
    budLimitInputRef,
    createBudgetLimit,
  };
};