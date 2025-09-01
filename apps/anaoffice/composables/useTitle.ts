export const useTitle = () => {
  const title = useState<string>('page-title', () => 'Dashboard')
  function setTitle(t: string) { title.value = t }
  return { title, setTitle }
}