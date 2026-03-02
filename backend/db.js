const fs = require('fs')
const path = require('path')

const dataDir = path.join(__dirname, 'data')

// Helper functions for JSON file database
const readDB = (collection) => {
  const filePath = path.join(dataDir, `${collection}.json`)
  const data = fs.readFileSync(filePath, 'utf8')
  return JSON.parse(data)
}

const writeDB = (collection, data) => {
  const filePath = path.join(dataDir, `${collection}.json`)
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
}

const findOne = (collection, query) => {
  const data = readDB(collection)
  return data.find(item => {
    return Object.keys(query).every(key => item[key] === query[key])
  })
}

const find = (collection, query = {}) => {
  const data = readDB(collection)
  if (Object.keys(query).length === 0) return data
  
  return data.filter(item => {
    return Object.keys(query).every(key => {
      if (typeof query[key] === 'object' && query[key].$regex) {
        return new RegExp(query[key].$regex, 'i').test(item[key])
      }
      return item[key] === query[key]
    })
  })
}

const insertOne = (collection, doc) => {
  const data = readDB(collection)
  const newDoc = { ...doc, _id: generateId(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() }
  data.push(newDoc)
  writeDB(collection, data)
  return newDoc
}

const updateOne = (collection, query, update) => {
  const data = readDB(collection)
  const index = data.findIndex(item => {
    return Object.keys(query).every(key => item[key] === query[key])
  })
  
  if (index !== -1) {
    data[index] = { ...data[index], ...update, updatedAt: new Date().toISOString() }
    writeDB(collection, data)
    return data[index]
  }
  return null
}

const deleteMany = (collection, query = {}) => {
  const data = readDB(collection)
  const filtered = Object.keys(query).length === 0 ? [] : data.filter(item => {
    return !Object.keys(query).every(key => item[key] === query[key])
  })
  writeDB(collection, filtered)
  return { deletedCount: data.length - filtered.length }
}

const countDocuments = (collection, query = {}) => {
  return find(collection, query).length
}

const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

module.exports = {
  readDB,
  writeDB,
  findOne,
  find,
  insertOne,
  updateOne,
  deleteMany,
  countDocuments
}
