
import React,{useRef,useEffect,useState} from "react"
import * as monaco from "monaco-editor"
import axios from "axios"

export default function App(){

 const editorRef = useRef(null)
 const monacoRef = useRef(null)
 const [output,setOutput] = useState("")
 const [chat,setChat] = useState("")
 const [agent,setAgent] = useState("")

 useEffect(()=>{
  if(editorRef.current){
   monacoRef.current = monaco.editor.create(editorRef.current,{
    value:"console.log('DevMind Complete IDE')",
    language:"javascript",
    theme:"vs-dark"
   })
  }
 },[])

 async function run(){
  try {
    const code = monacoRef.current.getValue()
    const res = await axios.post(`/api/run`,{code})
    setOutput(res.data.output || "No output")
  } catch (err) {
    setOutput("Error: " + (err.response?.data?.error || err.message))
  }
 }

 async function askAI(){
  try {
    const code = monacoRef.current.getValue()
    const res = await axios.post(`/api/ai/chat`,{message:chat,code})
    setOutput(res.data.reply || "No reply")
  } catch (err) {
    setOutput("Error: " + (err.response?.data?.error || err.message))
  }
 }

 async function runAgent(){
  try {
    const code = monacoRef.current.getValue()
    const res = await axios.post(`/api/agent`,{command:agent,code})
    setOutput(res.data.result || "No result")
  } catch (err) {
    setOutput("Error: " + (err.response?.data?.error || err.message))
  }
 }

 return(
 <div style={{display:"flex",flexDirection:"column",height:"100vh"}}>

  <div style={{flex:1}} ref={editorRef}></div>

  <div style={{background:"#111",color:"#fff",padding:5}}>
   <button onClick={run}>Run Code</button>
   <input placeholder="Ask AI" value={chat} onChange={e=>setChat(e.target.value)} />
   <button onClick={askAI}>Ask</button>
   <input placeholder="/agent fix-bugs" value={agent} onChange={e=>setAgent(e.target.value)} />
   <button onClick={runAgent}>Agent</button>
  </div>

  <div style={{background:"#000",color:"#0f0",padding:10,height:150,overflow:"auto"}}>
   {output}
  </div>

 </div>
 )
}
