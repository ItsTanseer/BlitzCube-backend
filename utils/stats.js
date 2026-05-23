const express = require('express');
const verifyToken = require('../middlewares/auth');
const Solves = require('../Schemas/SolveSchema');
const statsRouter = express.Router();

const calculateStats = (solves) => {
        if (!solves.length) {
            return {
                ao5: null,
                ao12: null,
                pb: null
            }
        }

        var ao5;
        var ao12;



        //pb
        const validTimes = solves.filter(item => !item.dnf).map(item => item.time)

        const pb = validTimes.length ? Math.min(...validTimes) : null

        //ao5
        if (solves.length >= 5) {
            const last5 = solves.slice(0,5)
            var time5 = last5.map(item => item.dnf ? Infinity : item.time)

            const dnfCount5 = last5.filter(item => item.dnf).length



            const sortedTime = [...time5].sort((a, b) => a - b)
          

            const trimmed5 = sortedTime.slice(1, -1);

            if (dnfCount5 >= 2) {
                ao5 = "DNF"
            }
            else {


                var sum = 0;
                trimmed5.forEach(item => {
                    sum += item;
                })
                ao5 = sum / 3;
                ao5 = Number(ao5.toFixed(2))
            }




        }


        //ao12
        if (solves.length >= 12) {
            const last12 = solves.slice(0,12)
            const time12 = last12.map(item => item.dnf ? Infinity : item.time);

            //dnf for ao12
            const dnf12Count = last12.filter(item => item.dnf).length;

            const time12Sorted = [...time12].sort((a, b) => a - b)
            const trimmed12 = time12Sorted.slice(1, -1)
            if (trimmed12.length < 10) {
                return {
                    ao5: ao5,
                    ao12: null,
                    pb: pb,
                    
                }
            }
            if (dnf12Count >= 2) {
                ao12 = "DNF"
            }
            else {


                let sum = 0;
                trimmed12.forEach(item => {
                    sum += item;
                })
                ao12 = sum / 10
                ao12 = Number(ao12.toFixed(2));
            }
        }

        return { ao5, ao12, pb }

    }


statsRouter.get('/stats', verifyToken, async (req, res) => {

    



    try {

        const allTimes = await Solves.find({ userId: req.user.id }).sort({createdAt:-1})


        //today and yesterday solves
        const today = new Date().toISOString().split("T")[0]
        const todaySolves = await Solves.find({
            userId: req.user.id,
            date: today
        }).sort({ createdAt: -1 })

        const d = new Date()
        d.setDate(d.getDate() - 1)

        const yesterday = d.toISOString().split("T")[0]

        const yesterdaySolves = await Solves.find({
            userId: req.user.id,
            date: yesterday
        }).sort({ createdAt: -1 })


        const overallStats = calculateStats(allTimes)
        const todayStats = calculateStats(todaySolves);
        const yesterdayStats = calculateStats(yesterdaySolves)


        



        return res.json({
            success: true,

            overall: overallStats,

            today: todayStats,
            yesterday: yesterdayStats

        })
    }
    catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        })
    }
})

statsRouter.get('/stats/weekly', verifyToken, async (req, res)=> {
    try {
        const result=[]
        for (let i=6; i>=0; i--) {
            const d = new Date();
            d.setDate(d.getDate()-i);
            const date = d.toISOString().split("T")[0]
            const solves = await Solves.find({ userId: req.user.id, date:date }).sort({createdAt:-1})
            const stats = calculateStats(solves);
            result.push({
                date:date,
                ao5:stats.ao5,
                ao12:stats.ao12,
                pb:stats.pb
            })

        }

        return res.json({
            success:true,
            data:result
        })
    }
    catch(error) {
        res.status(500).json({
            success:false,
            message:error.message
        })
    }
})

module.exports = statsRouter