import { queryOptions } from '@tanstack/react-query'

export const GithubQueryOptions = queryOptions({
  queryKey: ['pokemon'],
  queryFn: async () => {
    // const response = await fetch('https://pokeapi.co/api/v2/pokemon/25')
    const response = await fetch('https://api.github.com/repos/TanStack/query')

    return response.json()
  },
})