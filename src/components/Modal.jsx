import { useEffect, useRef, useState } from "react";
import Button from "./Button.jsx";

const Modal = ({ isForClose, title, btn1, btn2, open, setClose, neededFn }) => {
  const [animateClass, setAnimateClass] = useState("");
  useEffect(() => {
    if(!open) return;

    const handleKeyDown = (event) => {
        if (event.key === "Escape") {
          setClose();
        }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [open, setClose]);
  //  or:
    //! this is if you have many dependencies that change frequently and you're seeing actual performance issues. 
  // const handleKeyDownRef = useRef();

  // useEffect(() => {
  //   handleKeyDownRef.current = () => {
  //     if (open) {
  //       if (event.key === "Escape") {
  //         setClose();
  //       }
  //     }
  //   };
  // }, [open, setClose]);

  // useEffect(() => {
  //   const handleKeyDown = (event) => handleKeyDownRef.current(event);
  //   window.addEventListener("keydown", handleKeyDown);
  //   return () => window.removeEventListener("keydown", handleKeyDown);
  // }, [open, setClose]);

  useEffect(() => {
    if (open) {
      setAnimateClass("animate__animated animate__bounceIn");
    } else if (!open && animateClass.includes("bounceIn")) {
      setAnimateClass("animate__animated animate__bounceOut");
      const cleanAnimateClass = () => setAnimateClass("");
      const timer = setTimeout(cleanAnimateClass, 3000);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const handleClose = typeof setClose === "function" ? setClose : () => {};
  const handleNeededFn = typeof neededFn === "function" ? neededFn : () => {};

  return (
    <div className={`over ${open ? "modal-active" : ""}`}>
      <div className={`modal ${animateClass}`} role="dialog" aria-modal="true">
        <div className="flex justify-between items-center mb-2">
          <h3 className="text-center justify-center">
            exceeded your <span className="">{title}</span> budget limit
          </h3>
          {isForClose && (
            <span className="justify-end" onClick={() => handleNeededFn()}>
              X
            </span>
          )}
        </div>
        <div className="flex justify-between align-center mt-1">
          <Button
            className="btn btn-start"
            neededFn={() => handleClose()}
            text={btn1}
          />
          <Button
            className="btn btn-end"
            neededFn={() => handleNeededFn()}
            text={btn2}
          />
        </div>
      </div>
    </div>
  );
};
export default Modal;
