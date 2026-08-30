import { useState, useCallback, useEffect, useMemo } from "react";
import Select from "./components/Select.jsx";
import Loading from "./components/Loading.jsx";
import { categoryList } from "./arrays";
import Button from "./components/Button.jsx";
import ExpenseItem from "./components/ExpenseItem.jsx";
import { toast, cssTransition } from "react-toastify";
import Modal from "./components/Modal.jsx";
import DynamicInput from "./components/DynamicInput.jsx";
import { getLocalStorageData, setLocalStorageData } from "./localstorage.jsx";
import { useBudgetLimits } from"./hooks/useBudgetLimits.jsx";
import { useExpenseForm } from "./hooks/useExpenseForm.js";
import { useExpenseFlow } from "./hooks/useExpenseFlow.js";

const CATEGORY_COLORS = {
  All: "text-black-200 bg-gray-400",
  Food: "bg-green-200 text-green-800",
  Transport: "bg-blue-200 text-blue-800",
  Entertainment: "bg-purple-200 text-purple-800",
  Bills: "bg-yellow-200 text-yellow-800",
};

const ExpenseTracker = ({ currentPage, setCurrentPage }) => {
  const [expenses, setExpenses] = useState(getLocalStorageData("expenses") || []);
  const [categories, setCategories] = useState(getLocalStorageData("categories") || categoryList);
  const [filteredCategories, setFilteredCategories] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [justAddedExp, setJustAddedExp] = useState(null);


  const bounceLeft = cssTransition({
    enter: "animate__animated animate__bounceInLeft",
    exit: "animate__animated animate__bounceOutRight",
  });

  const mainProperties = {
    position: "top-center",
    autoClose: 10000,
    hideProgressBar: false,
    closeOnClick: false,
    pauseOnHover: true,
    draggable: false,
    progress: undefined,
    theme: "light",
    transition: bounceLeft,
  };

  const {
    budgetLimits, totalPerCATEGORY, getPercentUsedView,
    categorybudget, setCategorybudget, budgetLimitAmount, setBudgetLimitAmount,
    budLimitInputRef, createBudgetLimit,
  } = useBudgetLimits(expenses);

  const {
    buttonType, setButtonType, newExpenseName, setNewExpenseName, category, setCategory,
    newExpenseDescription, setNewExpenseDescription, newExpenseAmount, setNewExpenseAmount,
    newExpenseDate, setNewExpenseDate, NewCategoryName, setNewCategoryName,
    loading, setLoading, resetForm, validate, prepareAddExpense,
  } = useExpenseForm(categories, budgetLimits, setCurrentPage, budLimitInputRef, mainProperties);

  const {
    open, ModalCatTitle,
    proceedAsDebtExp, cancelExpense, exceededCategory,
    setOpen
  } = useExpenseFlow(expenses, setExpenses, budgetLimits, totalPerCATEGORY, mainProperties,resetForm,setJustAddedExp,justAddedExp,buttonType);

  const percenetUsedPerCat = useMemo(() => {
    const budget = budgetLimits[filteredCategories] || budgetLimits["All"];
    const spent = totalPerCATEGORY[filteredCategories] || 0;
    return budget > 0 ? (spent / budget) * 100 : 0;
  }, [filteredCategories, budgetLimits, totalPerCATEGORY]);

  const percentView = useMemo(() => {
  if (filteredCategories !== "All") {
    return {
      single: true,
      category: filteredCategories,
      total: totalPerCATEGORY[filteredCategories]?.toFixed(2) ?? "0.00",
      percentUsed: percenetUsedPerCat?.toFixed(2),
    };
  }
  return {
    single: false,
    categories: Object.keys(totalPerCATEGORY).map((cat) => ({
      cat,
      total: totalPerCATEGORY[cat].toFixed(2),
    })),
  };
}, [filteredCategories, percenetUsedPerCat, totalPerCATEGORY]);

  const myExpenseList = useMemo(() => {
    return expenses.filter((e) => {
      const matchSearch =
        e.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        e.description.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat = filteredCategories === "All" || filteredCategories === e.category;
      return matchSearch && matchCat;
    });
  }, [expenses, filteredCategories, searchQuery]);


  const AddExpense = () => {    
    const newExpense = prepareAddExpense();
    if (!newExpense) return;
    setTimeout(() => {
      setExpenses((prev) => [...prev, newExpense]);
      setLoading(false);
      setJustAddedExp(newExpense);
      resetForm();
    }, 2000);
  };
  console.log(justAddedExp)

  const handleCreateCategory = () => {
    if (NewCategoryName && !categories.includes(NewCategoryName)) {
      setCategories([
        ...categories.slice(0, -1),
        NewCategoryName,
        ...categories.slice(-1),
      ]);
      setCategory(NewCategoryName);
      setNewCategoryName("");
    }
  };

  const handleEdit = (id) => {
    const TOeditEXPENSE = expenses.find((e) => e.id === id);
    setButtonType(TOeditEXPENSE.id);
    setNewExpenseName(TOeditEXPENSE.name);
    setNewExpenseDescription(TOeditEXPENSE.description);
    setNewExpenseDate(TOeditEXPENSE.date);
    setNewExpenseAmount(TOeditEXPENSE.amount);
    setCategory(TOeditEXPENSE.category);
    setJustAddedExp(TOeditEXPENSE);
    setCurrentPage("add");
    toast("editing mode: make your changes and save edit", mainProperties);
  };

  const saveEdit = () => {
    setLoading(true);
    const error = validate(newExpenseName, newExpenseAmount, newExpenseDate);
    if (error) {
      toast(error, mainProperties);
      setLoading(false);
      return;
    }

    const newChanges = expenses.map((e) =>
      e.id === buttonType
        ? {
            ...e,
            name: newExpenseName,
            date: newExpenseDate,
            amount: parseFloat(newExpenseAmount),
            category,
            description: newExpenseDescription,
          }
        : e
    );

    setExpenses(newChanges);
    setButtonType(null);
    setLoading(false);
    resetForm();
    toast("expense changed", mainProperties);
    setCurrentPage("dashboard");
  };

  useEffect(() => {
    setLocalStorageData("expenses", expenses);
    setLocalStorageData("categories", categories);
    setLocalStorageData("budgetLimits", budgetLimits);
  }, [expenses, budgetLimits, categories]);

  const onDeleteExpense = useCallback(
    (id) => {
      const expense = expenses.find((e) => e.id === id);
      if (!expense) return;
      setExpenses((prevExpenses) => prevExpenses.filter((e) => e.id !== id));
    },
    [expenses]
  );
console.log(exceededCategory)
console.log(open)
  return (
    <div className="p-4 rounded shadow-md bg-gray-100">
      {loading && <Loading />}
      {exceededCategory && (
        <Modal
          isForClose
          title={`${exceededCategory}`}
          btn1="proceed as debt expense"
          btn2="Cancel"
          open={!!exceededCategory}
          setClose={() => {
            proceedAsDebtExp(justAddedExp.category);
          }}
          setJustAddedExp={setJustAddedExp}
          neededFn={() => {cancelExpense();}}
        />
      )}
      <h2 className="text-2xl font-bold mb-4">Budget Tracker</h2>
      <nav className="flex gap-1">
        <Button neededFn={() => {setCurrentPage("dashboard"); setButtonType(null);resetForm()}} className="underline decoration-solid" text="dashboard" />
        <Button neededFn={() => setCurrentPage("add")} 
        className={`${!buttonType ? "underline decoration-solid" : "text-gray-500"}`}
        text={buttonType ? "editing expense" : "add expense"}
         />
      </nav>

      {currentPage === "add" && (
        <div>
          {!buttonType && (
            <div>
              <h5 className="font-semibold">set budget category limit</h5>
              <div className="mb-4 p-3 bg-gray-50 rounded grid-cols-3 grid gap-2">
                <Select category={categorybudget} setCategory={setCategorybudget} options={categories} excludeAddOpt={true} />
                <DynamicInput
                  type="number"
                  placeholder="budget limit amount"
                  value={budgetLimitAmount}
                  ref={budLimitInputRef}
                  onChange={(e) => setBudgetLimitAmount(e.target.value)}
                  className="flex-1 px-2 py-1 border rounded text-sm"
                />
              </div>
              <Button
                className="bg-yellow-500 hover:bg-yellow-600 w-full text-white"
                neededFn={() => createBudgetLimit(mainProperties)}
                text="create limit"
              />
            </div>
          )}
          <h3 className="text-sm font-semibold mb-2">{buttonType ? "Edit " : "Add New "}Item</h3>
          <div className="mb-4 p-3 bg-gray-50 rounded grid-cols-3 grid gap-2">
            <DynamicInput type="text" placeholder="expense name" value={newExpenseName} onChange={(e) => setNewExpenseName(e.target.value)} />
            <DynamicInput type="text" placeholder="expense description (optional)" value={newExpenseDescription} onChange={(e) => setNewExpenseDescription(e.target.value)} />
            <DynamicInput type="number" placeholder="Amount" value={newExpenseAmount} onChange={(e) => setNewExpenseAmount(e.target.value)} step="0.1" />
            <DynamicInput type="date" placeholder="Enter when you spent" value={newExpenseDate} onChange={(e) => setNewExpenseDate(e.target.value)} />
            <Select category={category} setCategory={setCategory} options={categories} />
            {category === "create a new category" && (
              <>
                <DynamicInput type="text" placeholder="new category name" value={NewCategoryName} onChange={(e) => setNewCategoryName(e.target.value)} />
                <Button className="bg-green-500 hover:bg-green-600 w-full text-white" neededFn={handleCreateCategory} text="Create Category" />
              </>
            )}
          </div>
          {buttonType === null ? (
            <Button className="hover:bg-blue-600 bg-blue-500 w-full text-white" neededFn={AddExpense} text={loading ? "adding..." : "Add Expense"} />
          ) : (
            <Button className="bg-yellow-500 hover:bg-yellow-600 w-full text-white" neededFn={saveEdit} text="save edit" />
          )}
        </div>
      )}

      {currentPage === "dashboard" && (
        <>
          <h3 className="text-sm font-semibold mb-2">Filter by:</h3>
          <div className="grid grid-cols-2 mb-[15px] gap-1">
            <Select category={filteredCategories} setCategory={setFilteredCategories} options={categories} excludeAddOpt={true} />
            <DynamicInput type="text" placeholder="search by expense name or description" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} />
          </div>
          {myExpenseList.length > 0 ? (
            <div>
              {percentView.single ? (
      <p>
        Total for {percentView.category}: ${percentView.total}
        {" | "}Percentage Used: {percentView.percentUsed}%
      </p>
    ) : (
      percentView.categories.map(({ cat, total }) => (
        <p key={cat}>{cat} Total: ${total}</p>
      ))
    )}
              {myExpenseList.map((expense) => (
                <ExpenseItem
                  key={expense.id}
                  id={expense.id}
                  name={expense.name}
                  description={expense.description}
                  amount={expense.amount}
                  category={expense.category}
                  Date={expense.date}
                  onDelete={onDeleteExpense}
                  onEdit={handleEdit}
                />
              ))}
            </div>
          ) : filteredCategories === "All" ? (
            <h4>no expenses added yet</h4>
          ) : (
            <h4>no expenses found on this category</h4>
          )}
        </>
      )}
    </div>
  );
};

const MainDisplay = () => {
  const [currentPage, setCurrentPage] = useState("dashboard");
  return (
    <div className="min-h-screen bg-gray-100 p-1">
      <ExpenseTracker currentPage={currentPage} setCurrentPage={setCurrentPage} />
    </div>
  );
};

export default MainDisplay;