"use client"

import { useEffect } from "react"
import Header from "./Header2"
import Sider from "./Sider"
import Center from "./Center"

export default function MetaStreamInterface() {

  useEffect(() => {
    console.log("onRender")
  }, [])

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <div className="flex">
        <Sider />
        <Center />
      </div>
    </div>
  )
}
