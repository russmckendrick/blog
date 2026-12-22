import rawData from './reading.json'
import { cutoff } from './reading-config.json'

const readingData = rawData.filter((item: any) => item.time >= cutoff)

export default readingData
