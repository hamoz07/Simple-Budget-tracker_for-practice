import {useState
,useMemo,useRef,useEffect}  from 'react'
import {getLocalStorageData, setLocalStorageData} from '../localstorage'
import {toast} from 'react-toastify'
export const useExpenseFlow = (expenses, setExpenses, budgetLimits, totalPerCATEGORY, mainProperties,resetForm,setJustAddedExp,justAddedExp,buttonType) => {
  const [pendingCancellation, setPendingCancellation] = useState(null);
  const [userBackOff, setUserBackOff] = useState("");
  const [open, setOpen] = useState(false);
  const [ModalCatTitle, setModalCatTitle] = useState("All");
  const [acceptedDebtCategories, setAcceptedDebtCategories] = useState(() => {
    const stored = getLocalStorageData("acceptedDebtCategories");
    return new Set(Array.isArray(stored) ? stored : []);
  });

  const toastIds = useRef({});
  const expensesRef = useRef(expenses);
  const cancellationInFlightRef = useRef(null);

  useEffect(() => { expensesRef.current = expenses; }, [expenses]);

  // useEffect(() => {
  //   setLocalStorageData("acceptedDebtCategories", Array.from(acceptedDebtCategories));
  // }, [acceptedDebtCategories]);
  const exceededCategory = useMemo(() => {
  if(pendingCancellation) return null;
  return Object.keys(totalPerCATEGORY).find((cat) => {
    const budget = budgetLimits[cat];
  
      return budget && totalPerCATEGORY[cat] > budget && !acceptedDebtCategories.has(cat);
  
  }) ?? null;
}, [totalPerCATEGORY, budgetLimits, acceptedDebtCategories]);

  // main budget check
  useEffect(() => {
    if (!justAddedExp || exceededCategory) return;
      if(userBackOff == "user-sure") return;
      if(buttonType) return;
      console.log("reached here")
        
        const { category, amount } = justAddedExp;
        const remaining = budgetLimits[category] - totalPerCATEGORY[category];
        const text = remaining >= 0 ? "remaining" : "remaining after debt";
        toast(`spent ${amount.toFixed(2)} from ${category}, ${text}: ${remaining.toFixed(2)}`,
        { ...mainProperties, toastId: `${category}-${Date.now()}` });
        
    // }
  }, [exceededCategory, justAddedExp]);

  useEffect(() => {
        if (!exceededCategory) return;
        
    toast(
      `Budget exceeded for ${exceededCategory}! Total: $${totalPerCATEGORY[exceededCategory].toFixed(2)}, Limit: $${budgetLimits[exceededCategory]}`,
      { ...mainProperties, toastId: `budget-exceeded-${exceededCategory}` }
    );
    toastIds.current[exceededCategory] = `budget-exceeded-${exceededCategory}`
  },[exceededCategory])


  // cancellation trigger
  useEffect(() => {
    if (userBackOff === "user-sure") {
      const objToProceed = expensesRef.current.slice(-1)[0];
      setPendingCancellation(objToProceed);
      setExpenses((prev) => prev.filter((e) => e.id !== objToProceed?.id));
    }
  }, [userBackOff]);
  // deletion verifier
  useEffect(() => {
    if (!pendingCancellation) return;
    const timer = setTimeout(() => {
      const stillExists = expensesRef.current.some((e) => e.id === pendingCancellation.id);
      if (stillExists) {
        toast("Expense was not deleted successfully, try again", mainProperties);
        setOpen(true);
        setModalCatTitle(pendingCancellation.category || "All");
      } else {
        cancellationInFlightRef.current = false;
        if (toastIds.current[pendingCancellation.category]) {
          toast.dismiss(toastIds.current[pendingCancellation.category]);
          delete toastIds.current[pendingCancellation.category];
        }
        setPendingCancellation(false);
        setOpen(false);
        setJustAddedExp(null)
        setUserBackOff("");
        setTimeout(() => toast("Expense canceled successfully", mainProperties), 100);
      }
    }, 200);
    return () => clearTimeout(timer);
  }, [expenses, pendingCancellation]);

  // auto-dismiss toasts when back under budget
  useEffect(() => {
    Object.keys(budgetLimits).forEach((cat) => {
      const total = totalPerCATEGORY[cat] || 0;
      if (total <= budgetLimits[cat]) {
        if(toastIds.current[cat] && cancellationInFlightRef.current == false){
          toast.dismiss(toastIds.current[cat]);
          delete toastIds.current[cat]
        }
        // deleting category because back underBudget
        if(acceptedDebtCategories.has(cat)){
          setAcceptedDebtCategories(prev => {
    const next = new Set(prev);
    next.delete(cat);
    return next;
  });
        }
      }
    });
  }, [totalPerCATEGORY, budgetLimits]);

  const proceedAsDebtExp = (category) => {
    setAcceptedDebtCategories(prev => new Set([...prev, category]));
    setPendingCancellation(false);
    if(exceededCategory && justAddedExp){
      exceededCategory = open;
      setOpen(false);
    }
    setUserBackOff("user-backedOff");
    resetForm();
  };

  const cancelExpense = () => {
    cancellationInFlightRef.current = true;
    setUserBackOff("user-sure");
    setOpen(false);
  };

  return {
    pendingCancellation,
    setOpen,
    ModalCatTitle,
    proceedAsDebtExp,
    cancelExpense,
    exceededCategory,
    open
  };
};