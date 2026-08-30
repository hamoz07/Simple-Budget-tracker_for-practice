const DynamicInput = ({ type, placeholder, value, onChange, ...props }) => (
  <input
    type={type}
    placeholder={placeholder}
    value={value}
    onChange={onChange}
    className="w-full px-2 py-1 border rounded text-sm"
    {...props}
  />
);

export default DynamicInput
