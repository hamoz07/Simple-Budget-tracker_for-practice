export const getLocalStorageData = (key) => {
  const storedData = localStorage.getItem(key);
  return storedData ? JSON.parse(storedData) : null;
}

export const setLocalStorageData = (key,value) => {
    localStorage.setItem(key,JSON.stringify(value));
}
export const RemoveLocalStorageData = (key) => {
  localStorage.removeItem(key);
}
export const ClearLocalStorageData = () => {
  localStorage.clear();
}