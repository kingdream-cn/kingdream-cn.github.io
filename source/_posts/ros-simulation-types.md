---
title: 'ROS 中的仿真有哪几种'
tags:
  - ROS2
  - 仿真
  - Gazebo
  - Isaac Sim
  - 机器人
categories:
  - 技术
  - 机器人开发
keywords: ROS 2, 仿真, Gazebo, Isaac Sim, Webots, MuJoCo, CARLA, 机器人
description: 用大白话讲清楚 ROS 2 生态里常用的几类仿真器——Gazebo、Isaac Sim、Webots、MuJoCo、CARLA——各自是什么、什么时候用、为什么用，附一张 Gazebo 与 ROS 2 的版本配对，和一条能直接背的选型结论。
cover: /img/posts/ros-simulation-types/cover.jpg
abbrlink: 52390
date: 2026-12-09 10:00:00
updated: 2026-12-09 10:00:00
---

ROS 里的仿真，看着都叫仿真，其实差别很大。想选对，先得分清它们各自是什么。

## 仿真分四层

按它介入多深，我把 ROS 里的"仿真"分成四层。

```
ROS 仿真
├── 物理仿真（真有物理引擎）
│   ├── Gazebo
│   ├── Webots
│   ├── Isaac Sim
│   └── MuJoCo
├── 领域专用仿真
│   ├── CARLA（自动驾驶）
│   └── AirSim（无人机）
├── 业务层伪仿真（无物理引擎）
│   ├── ros2_control mock
│   └── rosbag2 回放
└── 纯可视化（不仿真）
    └── RViz
```

第一层是物理仿真。Gazebo、Webots、Isaac Sim 都在这一层。它们真有物理引擎，机器人会撞墙、会打滑、会有惯性。这是大多数人嘴里的"仿真"。

第二层是领域专用仿真。CARLA 做自动驾驶，AirSim 做无人机。它们也是仿真，但只为一个领域做得特别深，换个领域就不灵了。

第三层是业务层伪仿真。没有物理引擎，只把"导航""抓取"这些动作假掉，让整条流程跑通。常见的是 ros2_control 里的 mock 组件，或者 rosbag2 回放。

第四层是纯可视化。RViz 这种东西，它不仿真，只是把数据画出来给你看。

前两层才是真仿真，后两层经常被误当成仿真。先记住这个。

## Gazebo

Gazebo 是 ROS 生态里最老牌、最通用的物理仿真器，自带物理引擎，能模拟轮子、传感器、机械臂。

它有两个世代，得说清楚。

老的叫 Gazebo Classic，ROS 1 时代的标配，通过 gazebo_ros 接口接入。它已经停止维护了，2025 年初正式 EOL，新项目别碰。

新的就是现在的 Gazebo，早先叫 Ignition，后来改名 gz-sim。这是唯一还在维护的主线。物理引擎默认用 DART，也能换 ODE、Bullet。

版本按年份的字母排：Fortress（LTS）、Harmonic（LTS）、Ionic、Jetty（LTS）。跟 ROS 2 的配对关系要记牢：

- Jazzy、Humble 配 Harmonic；
- Lyrical 配 Jetty。

接入靠两个包：ros_gz_sim 负责启动，ros_gz_bridge 负责把 Gazebo 的话题、服务桥接成 ROS 2 的。

什么时候用它？要跑导航、验证移动机器人的整条链路，用它。为什么？免费开源、生态最全、教程最多，而且和 Nav2 这套导航栈深度绑定，网上能查到的坑几乎都是现成的答案。

## Isaac Sim

Isaac Sim 是 NVIDIA 出的，跟 Gazebo 完全不是一个路子。

它建在 Omniverse 平台上，物理引擎是 PhysX 5，渲染走 RTX 光线追踪。所以画面逼真，物理也跑在 GPU 上。

它真正的杀手锏有两个。一个是合成数据生成：能在虚拟场景里自动产出带标注的图片，喂给感知模型训练，省掉人工标注。另一个是大规模并行强化学习：靠 Isaac Lab（前身 Isaac Gym），能在 GPU 上同时跑成千上万个环境，训练机械臂之类的策略，这是 CPU 仿真器想都不敢想的规模。

跟 ROS 2 对接走 Isaac ROS 桥，底层是 DDS，所以话题能直接连。

代价也明显。它免费，但绑定 NVIDIA 生态，而且硬件门槛硬：得有一块像样的 NVIDIA RTX 显卡，显存 8GB 起步，少了跑不动。

什么时候用它？做感知、要合成数据、要大规模训练策略、做数字孪生。为什么？这些场景 CPU 仿真器要么跑不动，要么产不出你要的数据。

## Webots

Webots 是商用转开源的通用仿真器。

它最大的好处是开箱即用：自带一大堆现成机器人模型，装上就能跑，跨平台，安装也简单。跟 ROS 2 对接用 webots_ros2。

什么时候用它？教学，或者想最快看到一个 demo 跑起来。为什么？省事。你不用自己建模型、调环境，打开就有。

## MuJoCo

MuJoCo 是个物理引擎，不是完整的"仿真器"，但它在这份清单里值得一提。

它是 DeepMind 在 2021 年开源的，专长是接触动力学：机械臂抓东西、足式机器人踩地，这种接触密集的场景，它算得又准又快。模型格式 MJCF 很轻量。

强化学习圈子基本把它当标配，Gymnasium 内置支持它。跟 ROS 2 对接靠 mujoco_ros2_control 这类社区包。

什么时候用它？机械臂、足式机器人、接触密集的任务，或者要做 RL。为什么？接触密集场景 Gazebo 反而费劲，MuJoCo 是专业的。

## CARLA

CARLA 是自动驾驶专用的仿真器，基于 Unreal Engine 做的。

它的价值在传感器：相机、激光雷达、毫米波雷达，车载的那套传感器它仿得特别全。跟 ROS 2 对接用 carla-ros-bridge。

什么时候用它？验证自动驾驶的感知、规划算法。为什么？通用仿真器给不了这么全的车载传感器栈。反过来，你不是做车的，就别碰它。

## 怎么选

讲了这么多，落到一个能直接背的结论。

默认用 Gazebo Harmonic（或者 Jetty），配 ROS 2 的 Jazzy 或 Lyrical，够用。

三个例外：

- 教学、想快速出结果，用 Webots；
- 做感知、要合成数据、有 GPU，用 Isaac Sim；
- 只想验证算法逻辑、跑 CI，别上仿真器，用 mock 加 rosbag2 回放。

一句话：先想清楚你要仿真什么，再选工具，别反过来。
