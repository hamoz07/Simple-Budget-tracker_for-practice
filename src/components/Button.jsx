

const Button = ({className, text, neededFn}) => {
  return (
     <button
        onClick={neededFn}
        className={`py-1 rounded text-sm cursor-pointer ${className}`}
      >
        {text}
      </button>
  )
}

export default Button
