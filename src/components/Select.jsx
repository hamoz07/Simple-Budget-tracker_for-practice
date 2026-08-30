import { useCallback, useEffect, useMemo } from "react"

const Select = ({category,setCategory, options, excludeAddOpt = false}) => {
const filteredOptions = useMemo(() => {
  if(excludeAddOpt){
    return options.filter(opt => opt !== "create a new category");
  }
  return options
},[options,excludeAddOpt])
  const SelectChange = useCallback((e) => {
       setCategory(e.target.value)
  },[setCategory])

  return (
    <select
          value={category}
          onChange={SelectChange}
          className="border-b-blue-100 border-2 p-1 "
        >
          {filteredOptions.map((cat) => (
            <option key={cat} value={cat || ""}>
              {cat}
            </option>
          ))}
      </select>
  )
}

export default Select
