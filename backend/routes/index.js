const express = require("express");
const router = express.Router();


const routes = [
    {
        path: "/auth",
        loader: () => require("./auth.route")
    },
    {
        path: "/user",
        loader: () => require("./user.route")
    },
    {
        path: "/club",
        loader: () => require("./club.route")
    },
    {
        path: "/event",
        loader: () => require("./event.route")
    },
    {
        path: "/points",
        loader: () => require("./points.route")
    },
    {
        path: "/website",
        loader: () => require("./website.route")
    },
    {
        path: "/app_update",
        loader: () => require("./app_update.route")
    },
    {
        path: "/marketplace",
        loader: () => require("./marketplace.route")
    },
    {
        path: "/analytics",
        loader: () => require("./analytics.route")
    },
    {
        path: "/payment",
        loader: () => require("./payment.route")
    },
    {
        path: "/payment/recurring",
        loader: () => require("./payment.recurring.route")
    },
    {
        path: "/transaction",
        loader: () => require("./transaction.route")
    },
    {
        path: "/video_analytics",
        loader: () => require("./video_analytics.route")
    },
    {
        path: "/notification",
        loader: () => require("./notification.route")
    },
    {
        path: "/session_pass",
        loader: () => require("./session_pass.route")
    }
]

routes.forEach((e) => {
    try {
        router.use(e.path, e.loader());
    } catch (error) {
        console.error(`Failed to mount route ${e.path}:`, error.message);
    }
  });

module.exports = router;
