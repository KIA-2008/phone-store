import Product from "../models/Product.js";
import fileService from "../services/fileService.js";

export default new class ProductController{
    async CreateProduct(req , res){ // Асинхронный метод для создания товара, принимает запрос (req) и ответ (res)
        try { // Блок try для отлова возможных ошибок при выполнении кода
            const{brand , model , title , description , price , quantity , storage , color , screen , camera , battery , os , cpu , ram} = req.body // Извлекаем все поля товара из данных, которые отправил клиент
    
            let imagesPath = [] // Создаем пустой массив для хранения путей к сохраненным картинкам
            
            if (req.files && req.files.images){ // Проверяем, есть ли в запросе загруженные файлы и есть ли среди них поле "images"
                const files = Array.isArray(req.files.images) ? req.files.images : [req.files.images] // Если файл один, оборачиваем его в массив, чтобы цикл ниже работал одинаково и для одного, и для нескольких файлов
    
                for(const file of files){ // Запускаем цикл для обработки каждой загруженной картинки по очереди
                    let cheackFile = await fileService.saveFile(file) // Вызываем сервис для сохранения файла и ждем, пока он вернет путь к нему
                    imagesPath.push(cheackFile) // Добавляем полученный путь к картинке в наш общий массив путей
                }
            }
            console.log(imagesPath); // Выводим итоговый массив путей в консоль для проверки (отладки)
            
            const newProduct = await Product.create({brand , model , title , description , price , quantity , storage , color , specs: {screen , camera , battery , os , cpu , ram} , images: imagesPath}) // Создаем новую запись в базе данных, передавая все поля и объединяя технические характеристики в вложенный объект specs
            
            res.status(200).json(newProduct) // Отправляем клиенту успешный ответ (статус 200) с данными созданного товара в формате JSON                                       
        }catch(err){ // Если в блоке try произошла ошибка, перехватываем управление сюда
            console.log("Ошибка при добавлении товара: " + err); // Выводим сообщение об ошибке в консоль сервера для анализа
        }
    } // Конец метода контроллера

    async GetProducts(req , res){
        try {
            const products = await Product.find()
            res.status(200).json(products)
        } catch (err) {
            console.log("Ошибка при получении товаров: " + err);
            
        }
    }
    
    async GetProduct(req , res){
        try {
            const {id} = req.params
            const product = await Product.findById(id)
            res.status(200).json(product)
        } catch (err) {
            console.log("Ошибка при получении товара: " + err);
        }
    }

    async DeleteProduct(req,res){
        try {
            const {id} = req.params
            const product = await Product.findByIdAndDelete(id)
            res.status(200).json(product)
        } catch (err) {
            console.log("Ошибка при удалении товара: " + err);
        }
    }

    
    async UpdateProduct(req,res){
        try {
            const {id} = req.params
            const{brand , model , title , 
                description , price , quantity , 
                storage , color , screen , 
                camera , battery , os , cpu , ram} = req.body
            
            const product = await Product.findByIdAndUpdate(id , {brand , model , title , 
                description , price , quantity , 
                storage , color , screen , 
                camera , battery , os , cpu , ram})

            if (product) {
                res.json(product)
            }
            res.send("Такой продукт не найден")
        } catch (err) {
            console.log("Ошибка при обновлении товара: " + err);
        }
    }
}
