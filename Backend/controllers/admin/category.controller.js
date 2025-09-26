const Category = require("../../model/category.model");

exports.addCateogory = async function (req, res, next) {
  const {icon, name} = req.body; 
  if(!icon || !name){
    return res.status(400).json({
      message: 'please fill all the fields '
    }); 
  }
  Category.create(req.body)
    .then((category) => {
      return res.status(201).json({
        message: "Category created successfully",
        category: category,
      });
    })
    .catch((error) => {
      return res.status(500).json({
        type: error.name,
        message: error.message,
      });
    });
};
exports.getCategoryById = async function (req, res) {
  try {
    const id = req.params.id;
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        message: "could not find category",
      });
    }
    return res.status(201).json(category);
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
exports.getAllCategories = async function (req, res) {
  try {
    const categories = await Category.find();
    if (!categories) {
      return res.status(404).json({
        message: "could not find categories",
      });
    }
    return res.status(201).json(categories);
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
exports.deleteCategoryById = async function (req, res) {
  try {
    const id = req.params.id;
    const category = await Category.findById(id);
    if (!category) {
      return res.status(404).json({
        message: "could not find category",
      });
    }
    await category.delteOne();
    return res.status(204).end();
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
exports.updateCategoryById = async function (req, res) {
  try {
    const { icon, name, description } = req.body;
    const categoryId = req.params.id;

    const category = await Category.findByIdAndUpdate(
      req.params.id,
      {
        icon,
        description,
        name,
      },
      {
        new: true,
      }
    );

    if (!category) {
      return res.status.json(500)({ message: "could not update hte category" });
    }
    return res.json(category);
  } catch (error) {
    return res.status(500).json({
      type: error.name,
      message: error.message,
    });
  }
};
