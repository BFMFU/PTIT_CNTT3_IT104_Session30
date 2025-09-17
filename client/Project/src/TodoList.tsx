import React, { useState, useEffect } from "react";
import {
  Input,
  Button,
  Tabs,
  Checkbox,
  List,
  Space,
  Modal,
  message,
  Spin,
} from "antd";
import {
  EditOutlined,
  DeleteOutlined,
  ExclamationCircleOutlined,
} from "@ant-design/icons";
import axios from "axios";
import "./Todo.css";

const { TabPane } = Tabs;

interface Task {
  id: number;
  name: string;
  completed: boolean;
}

export default function TodoList() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [filteredTasks, setFilteredTasks] = useState<Task[]>([]);
  const [filter, setFilter] = useState<string>("all");
  const [newTask, setNewTask] = useState<string>("");

  const [isEditModalVisible, setIsEditModalVisible] = useState<boolean>(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] =
    useState<boolean>(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);
  const [isClearCompletedModalVisible, setIsClearCompletedModalVisible] =
    useState(false);
  const [isClearAllModalVisible, setIsClearAllModalVisible] = useState(false);

  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    fetchTasks();
  }, []);

  const fetchTasks = async () => {
    try {
      setLoading(true);
      const res = await axios.get<Task[]>("http://localhost:8080/todoList");
      setTasks(res.data);
      setFilteredTasks(res.data);
    } catch (err) {
      message.error("Lỗi khi tải dữ liệu!");
      console.error("Error fetching tasks:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let newList = [...tasks];
    if (filter === "completed") {
      newList = tasks.filter((task) => task.completed);
    } else if (filter === "active") {
      newList = tasks.filter((task) => !task.completed);
    }
    setFilteredTasks(newList);
  }, [filter, tasks]);

  const addTask = async () => {
    if (!newTask.trim()) {
      message.warning("Tên công việc không được để trống!");
      return;
    }
    const task: Task = { id: Date.now(), name: newTask, completed: false };
    try {
      setLoading(true);
      await axios.post("http://localhost:8080/todoList", task);
      setTasks([...tasks, task]);
      setNewTask("");
      message.success("Thêm công việc thành công!");
    } catch (err) {
      message.error("Lỗi khi thêm công việc!");
      console.error("Error adding task:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleComplete = async (task: Task) => {
    try {
      setLoading(true);
      await axios.put(`http://localhost:8080/todoList/${task.id}`, {
        ...task,
        completed: !task.completed,
      });
      setTasks(
        tasks.map((t) =>
          t.id === task.id ? { ...t, completed: !t.completed } : t
        )
      );
    } catch (err) {
      message.error("Lỗi khi cập nhật công việc!");
      console.error("Error updating task:", err);
    } finally {
      setLoading(false);
    }
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setIsEditModalVisible(true);
  };

  const handleEdit = async () => {
    if (!editingTask) return;
    try {
      setLoading(true);
      await axios.put(
        `http://localhost:8080/todoList/${editingTask.id}`,
        editingTask
      );
      setTasks(tasks.map((t) => (t.id === editingTask.id ? editingTask : t)));
      setIsEditModalVisible(false);
      message.success("Cập nhật công việc thành công!");
    } catch (err) {
      message.error("Lỗi khi cập nhật công việc!");
      console.error("Error editing task:", err);
    } finally {
      setLoading(false);
    }
  };

  const openDeleteModal = (task: Task) => {
    setDeletingTask(task);
    setIsDeleteModalVisible(true);
  };

  const handleDelete = async () => {
    if (!deletingTask) return;
    try {
      setLoading(true);
      await axios.delete(`http://localhost:8080/todoList/${deletingTask.id}`);
      setTasks(tasks.filter((t) => t.id !== deletingTask.id));
      setIsDeleteModalVisible(false);
      message.success("Xóa công việc thành công!");
    } catch (err) {
      message.error("Lỗi khi xóa công việc!");
      console.error("Error deleting task:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleClearAll = async () => {
    try {
      setLoading(true);

      await Promise.all(
        tasks.map((task) =>
          axios.delete(`http://localhost:8080/todoList/${task.id}`)
        )
      );

      setTasks([]);
      setIsClearAllModalVisible(false);
      message.success("Đã xóa tất cả công việc!");
    } catch (err) {
      console.error(err);
      message.error("Lỗi khi xóa tất cả công việc!");
    } finally {
      setLoading(false);
    }
  };

const handleClearCompleted = async () => {
  try {
    setLoading(true);
    const completedTasks = tasks.filter(task => task.completed);

    await Promise.all(
      completedTasks.map(task =>
        axios.delete(`http://localhost:8080/todoList/${task.id}`)
      )
    );

    setTasks(tasks.filter(task => !task.completed));
    setIsClearCompletedModalVisible(false);
    message.success("Đã xóa tất cả công việc hoàn thành!");
  } catch (err) {
    console.error(err);
    message.error("Lỗi khi xóa công việc hoàn thành!");
  } finally {
    setLoading(false);
  }
};


  return (
    <div style={{ maxWidth: 500, margin: "20px auto", position: "relative" }}>
      <h2>Quản lý công việc</h2>
      <Space>
        <Input
          placeholder="Nhập tên công việc"
          value={newTask}
          onChange={(e) => setNewTask(e.target.value)}
        />
        <Button type="primary" onClick={addTask}>
          Thêm công việc
        </Button>
      </Space>

      <Tabs
        defaultActiveKey="all"
        onChange={setFilter}
        style={{ marginTop: 20 }}
      >
        <TabPane tab="Tất cả" key="all" />
        <TabPane tab="Hoàn thành" key="completed" />
        <TabPane tab="Đang thực hiện" key="active" />
      </Tabs>

      {loading && (
        <div
          style={{
            position: "absolute",
            inset: 0,
            backgroundColor: "rgba(255,255,255,0.6)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 10,
          }}
        >
          <Spin size="large" />
        </div>
      )}

      <div style={{ maxHeight: 250, overflowY: "auto" }}>
        <List
          dataSource={filteredTasks}
          renderItem={(task) => (
            <List.Item
              actions={[
                <EditOutlined
                  key="edit"
                  style={{ color: "orange" }}
                  onClick={() => openEditModal(task)}
                />,
                <DeleteOutlined
                  key="delete"
                  style={{ color: "red" }}
                  onClick={() => openDeleteModal(task)}
                />,
              ]}
            >
              <Checkbox
                checked={task.completed}
                onChange={() => toggleComplete(task)}
              >
                <span
                  style={{
                    textDecoration: task.completed ? "line-through" : "none",
                  }}
                >
                  {task.name}
                </span>
              </Checkbox>
            </List.Item>
          )}
        />
      </div>

      <Modal
        title="Sửa công việc"
        open={isEditModalVisible}
        onCancel={() => setIsEditModalVisible(false)}
        onOk={handleEdit}
        okText="Cập nhật"
        cancelText="Hủy"
      >
        <Input
          value={editingTask?.name || ""}
          onChange={(e) =>
            setEditingTask(
              editingTask ? { ...editingTask, name: e.target.value } : null
            )
          }
        />
      </Modal>

      <Modal
        title="Xác nhận"
        open={isDeleteModalVisible}
        onCancel={() => setIsDeleteModalVisible(false)}
        onOk={handleDelete}
        okText="Xóa"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
      >
        <ExclamationCircleOutlined style={{ color: "red", marginRight: 8 }} />
        Bạn có chắc chắn muốn xóa công việc <b>{deletingTask?.name}</b> không?
      </Modal>
      <div className="todo-actions">
        <Button danger onClick={() => setIsClearCompletedModalVisible(true)}>
          Xóa công việc hoàn thành
        </Button>

        <Button
          danger
          onClick={handleClearAll}
        >
          Xóa tất cả công việc
        </Button>
      </div>
      <Modal
        title="Xác nhận"
        open={isClearCompletedModalVisible}
        onCancel={() => setIsClearCompletedModalVisible(false)}
        onOk={handleClearCompleted}
        okText="Xác nhận"
        cancelText="Hủy"
        okButtonProps={{ danger: true }}
      >
        <ExclamationCircleOutlined style={{ color: "red", marginRight: 8 }} />
        Bạn có chắc chắn muốn xóa <b>tất cả công việc đã hoàn thành</b> không?
      </Modal>
    </div>
  );
}
