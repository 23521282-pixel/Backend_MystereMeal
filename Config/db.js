// config/db.js
import mongoose from "mongoose";

const MongoDB_URI = 'mongodb+srv://food:dX47enH3aNvfjmv@cluster0.9sqiqsv.mongodb.net/?authSource=admin&appName=Cluster0'
const DB_Name = 'web_dev'
import {MongoClient,ServerApiVersion} from 'mongodb'

let dbInstance = null

const mongoClientInstance = new MongoClient(MongoDB_URI,{
    serverApi: {
        version: ServerApiVersion.v1,
        strict:true,
        deprecationErrors:true,
    }
})

export const CONNECT_DB=async ()=>{
    await mongoClientInstance.connect()

    dbInstance= mongoClientInstance.db(DB_Name)
};

export const GET_DB = () => {
    if(!dbInstance) throw new Error('Must connect to Database first!')
    return dbInstance
}
//dX47enH3aNvfjmv
export default CONNECT_DB; // Xuất hàm kết nối chính làm mặc định