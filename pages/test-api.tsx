import { useEffect } from 'react'
import { Text, View } from 'react-native'

export default function ApiTestScreen() {
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch(
          'https://jsonplaceholder.typicode.com/posts'
        )

        const data = await response.json()

        // 👇 PRINT DATA IN CONSOLE
        console.log('API Response:', data)
      } catch (error) {
        console.error('API Error:', error)
      }
    }

    fetchData()
  }, [])

  return (
    <View>
      <Text>Check console for API response</Text>
    </View>
  )
}


// You are given an array apple of size n and an array capacity of size m.

// There are n packs where the ith pack contains apple[i] apples. There are m boxes as well, and the ith box has a capacity of capacity[i] apples.

// Return the minimum number of boxes you need to select to redistribute these n packs of apples into boxes.

// Note that, apples from the same pack can be distributed into different boxes.

 