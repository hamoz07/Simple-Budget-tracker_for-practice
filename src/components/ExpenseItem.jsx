import { memo } from "react";
import Button from "./Button.jsx";

const CATEGORY_COLORS = {
  All: "text-black-200 bg-gray-400",
  Food: "bg-green-200 text-green-800",
  Transport: "bg-blue-200 text-blue-800",
  Entertainment: "bg-purple-200 text-purple-800",
  Bills: "bg-yellow-200 text-yellow-800",
};


const ExpenseItem = memo(
  ({ name, description, amount, category, onDelete, Date, id, onEdit }) => {
    return (
      <div className="flex justify-between flex-row items-center w-[100%] h-fit p-2 bg-white rounded shadow mb-2">
        <div className="flex gap-2">
          <div>
            <h3 className="font-bold">{name}</h3>
            {description && <h3 className="font-extralight">{description}</h3>}
          </div>
          <p
            className={`text-sm ${
              CATEGORY_COLORS[category] ?? "bg-gray-400"
            } rounded h-fit py-1 px-2 w-fit text-center`}
          >
            {category}
          </p>
        </div>
        <div className="flex items-center">
          <span className="font-bold mr-4">${amount.toFixed(2) || 0}</span>
          <span className="text-gray-600 text-sm w-fit h-fit">
            {Date || new Date().toLocaleDateString().split("T")[0]}
          </span>
        </div>
        <Button
          className="text-red-500 hover:text-red-700"
          neededFn={() => onDelete(id)}
          text={"Delete expense"}
        />
        <Button
          className="text-blue-500 hover:text-blue-700"
          neededFn={() => onEdit(id)}
          text={"Edit expense"}
        />
      </div>
    );
  },
);

export default ExpenseItem