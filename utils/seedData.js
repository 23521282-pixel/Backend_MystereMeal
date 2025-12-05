import mongoose from 'mongoose';
const Recipe = require('./models/Recipe'); // model công thức nấu ăn
const recipes = [
    { title: "Phở bò", ingredients: ["bò", "bánh phở", "hành"], instructions: "..." },
    { title: "Bánh mì", ingredients: ["bột mì", "thịt", "rau"], instructions: "..." },
];

mongoose.connect('mongodb://localhost:27017/food_recipe/web_dev')
    .then(async () => {
        await Recipe.deleteMany(); // xóa dữ liệu cũ
        await Recipe.insertMany(recipes); // chèn dữ liệu mẫu
        console.log("Database seeded!");
        mongoose.disconnect();
    })
    .catch(err => console.log(err));
