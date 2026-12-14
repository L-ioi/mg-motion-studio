import express from 'express'
import cors from 'cors'
import multer from 'multer'
import { execFile } from 'node:child_process'
import { promisify } from 'node:util'
import fs from 'node:fs'
import path from 'node:path'
import os from 'node:os'
const app=express(), upload=multer({dest:path.join(os.tmpdir(),'mg-upload')})
const execFileAsync=promisify(execFile)
app.use(cors())
app.get('/api/health',(req,res)=>res.json({ok:true,ffmpeg:'需要系统已安装 FFmpeg'}))
app.post('/api/convert-mp4',upload.single('video'),async(req,res)=>{
  if(!req.file)return res.status(400).json({error:'请上传 WebM 文件'})
  const out=req.file.path+'.mp4'
  try{
    await execFileAsync('ffmpeg',['-y','-i',req.file.path,'-c:v','libx264','-pix_fmt','yuv420p','-movflags','+faststart',out])
    res.download(out,'mg-motion.mp4',()=>{fs.rm(req.file.path,{force:true},()=>{});fs.rm(out,{force:true},()=>{})})
  }catch(e){
    fs.rm(req.file.path,{force:true},()=>{})
    res.status(500).json({error:'MP4 转换失败，请确认已安装 FFmpeg。'})
  }
})
const port=3001
app.listen(port,()=>console.log(`MG conversion server: http://localhost:${port}`))
