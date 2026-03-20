const { DataTypes } = require('sequelize');
const { sequelize } = require('./db');

const Product = sequelize.define('product', {
    title: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    slug: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true
    },
    price: {
        type: DataTypes.FLOAT,
        defaultValue: 0
    },
    description: {
        type: DataTypes.STRING,
        defaultValue: ""
    },
    images: {
        type: DataTypes.JSON,
        defaultValue: ["https://smithcodistributing.com/wp-content/themes/hello-elementor/assets/default_product.png"]
    },
    isDeleted: {
        type: DataTypes.BOOLEAN,
        defaultValue: false
    }
}, {
    timestamps: true
});

module.exports = Product;