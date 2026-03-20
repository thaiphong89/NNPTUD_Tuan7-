var express = require('express');
var router = express.Router();
let inventorySchema = require('../schemas/inventories');
let productSchema = require('../schemas/products');

// Get all
router.get('/', async function (req, res, next) {
    try {
        let result = await inventorySchema.findAll({
            include: [{ model: productSchema, as: 'product' }]
        });
        res.status(200).send(result);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// Get by ID
router.get('/:id', async function (req, res, next) {
    try {
        let result = await inventorySchema.findOne({
            where: { id: req.params.id },
            include: [{ model: productSchema, as: 'product' }]
        });
        if (result) {
            res.status(200).send(result);
        } else {
            res.status(404).send({ message: "ID NOT FOUND" });
        }
    } catch (error) {
        res.status(404).send({ message: "ID NOT FOUND" });
    }
});

// Add stock
router.post('/add_stock', async function (req, res, next) {
    try {
        const { product, quantity } = req.body; // product is productId
        if (!product || !quantity || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }
        
        let inventory = await inventorySchema.findOne({ where: { productId: product } });
        if (!inventory) return res.status(404).send({ message: "Inventory not found for this product" });

        inventory.stock += Number(quantity);
        await inventory.save();
        
        res.status(200).send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// Remove stock
router.post('/remove_stock', async function (req, res, next) {
    try {
        const { product, quantity } = req.body;
        if (!product || !quantity || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }

        let inventory = await inventorySchema.findOne({ where: { productId: product } });
        if (!inventory) return res.status(404).send({ message: "Inventory not found for this product" });

        if (inventory.stock < Number(quantity)) {
            return res.status(400).send({ message: "Not enough stock" });
        }

        inventory.stock -= Number(quantity);
        await inventory.save();

        res.status(200).send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// Reservation
router.post('/reservation', async function (req, res, next) {
    try {
        const { product, quantity } = req.body;
        if (!product || !quantity || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }

        let inventory = await inventorySchema.findOne({ where: { productId: product } });
        if (!inventory) return res.status(404).send({ message: "Inventory not found for this product" });

        if (inventory.stock < Number(quantity)) {
            return res.status(400).send({ message: "Not enough stock for reservation" });
        }

        inventory.stock -= Number(quantity);
        inventory.reserved += Number(quantity);
        await inventory.save();

        res.status(200).send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

// Sold
router.post('/sold', async function (req, res, next) {
    try {
        const { product, quantity } = req.body;
        if (!product || !quantity || quantity <= 0) {
            return res.status(400).send({ message: "Invalid product or quantity" });
        }

        let inventory = await inventorySchema.findOne({ where: { productId: product } });
        if (!inventory) return res.status(404).send({ message: "Inventory not found for this product" });

        if (inventory.reserved < Number(quantity)) {
            return res.status(400).send({ message: "Not enough reserved stock to sell" });
        }

        inventory.reserved -= Number(quantity);
        inventory.soldCount += Number(quantity);
        await inventory.save();

        res.status(200).send(inventory);
    } catch (error) {
        res.status(500).send({ message: error.message });
    }
});

module.exports = router;
