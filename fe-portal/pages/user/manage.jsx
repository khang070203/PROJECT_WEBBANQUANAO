import React, { useState, useEffect } from 'react';
import { Empty, Table, Button, Modal, Form, Input, Select, Spin } from 'antd'; // Import thêm Modal và Form
import axios from 'axios';
import Header from '@/components/Header';
import Heading from '@/components/Heading';
import Router from 'next/router';
import { swtoast } from "@/mixins/swal.mixin";

const UserManagementPage = () => {
    const [listUser, setListUser] = useState([]);
    const [isModalVisible, setIsModalVisible] = useState(false); // Trạng thái hiển thị Modal
    const [currentUser, setCurrentUser] = useState(null); // Người dùng đang được sửa
    const [isLoading, setIsLoading] = useState(false);
    const [form] = Form.useForm(); // Tạo instance của form

    const getListUser = async () => {
        try {
            const result = await axios.get('http://localhost:8080/api/users');
            setListUser(result.data);
        } catch (err) {
            console.log(err);
        }
    };

    // Lấy danh sách người dùng từ API
    useEffect(() => {
        getListUser();
    }, []);

    // Mở Modal và điền thông tin người dùng vào Modal
    const handleEditClick = async (user) => {
        setIsModalVisible(true); // Mở Modal
        setCurrentUser(null); // Reset currentUser trước khi tải dữ liệu mới
        try {
            const response = await axios.get(`http://localhost:8080/api/users/${user.user_id}`);
            setCurrentUser(response.data); // Cập nhật currentUser bằng dữ liệu mới
            form.setFieldsValue({
                email: response.data.email,
                role_id: response.data.Role?.role_id,
                customer_name: response.data.Customer_Info?.customer_name,
                phone_number: response.data.Customer_Info?.phone_number,
            }); // Set form values with the updated data
        } catch (err) {
            console.log(err);
            swtoast.error({ text: 'Không thể lấy thông tin người dùng!' });
        }
    };

    // Đóng Modal và reset form
    const handleCancel = () => {
        setIsModalVisible(false); // Đóng Modal
        form.resetFields(); // Reset các trường trong Form khi đóng Modal
    };

    // Cập nhật người dùng
    const handleSave = async (values) => {
        setIsLoading(true);
        try {
            const updatedUser = {
                ...currentUser,
                ...values, // Cập nhật thông tin người dùng từ form
            };
            const result = await axios.put(`http://localhost:8080/api/users/${currentUser.user_id}`, updatedUser);
            // Cập nhật danh sách người dùng sau khi sửa thành công
            setListUser((prev) => prev.map((user) => (user.user_id === currentUser.user_id ? updatedUser : user)));
            setIsModalVisible(false); // Đóng Modal
            swtoast.success({ text: 'Cập nhật người dùng thành công!' });
            getListUser();
            setCurrentUser(null); // Reset currentUser
        } catch (err) {
            console.log(err);
            swtoast.error({ text: 'Đã có lỗi xảy ra!' });
        } finally {
            setIsLoading(false);
        }
    };

    // Cấu trúc cột cho bảng
    const columns = [
        {
            title: 'Email',
            dataIndex: 'email',
            key: 'email',
        },
        {
            title: 'Role',
            dataIndex: 'Role',
            key: 'Role',
            render: (Role) => Role.role_name,
        },
        {
            title: 'Tên khách hàng',
            dataIndex: 'Customer_Info',
            key: 'Customer_Info',
            render: (Customer_Info) => Customer_Info?.customer_name || "Chưa cập nhật",
        },
        {
            title: 'Số điện thoại',
            dataIndex: 'Customer_Info',
            key: 'Customer_Info',
            render: (Customer_Info) => Customer_Info?.phone_number || "Chưa cập nhật",
        },
        {
            title: 'Địa chỉ',
            dataIndex: 'Customer_Info',
            key: 'Customer_Info',
            render: (Customer_Info) => Customer_Info?.address || "Chưa cập nhật",
        },
        {
            title: 'Thao tác',
            key: 'action',
            render: (_, record) => (
                <Button onClick={() => handleEditClick(record)} type="primary">
                    Sửa
                </Button>
            ),
        },
    ];

    return (
        <div className="user-manager">
            <Header title="Quản lý người dùng" />
            <div className="wrapper manager-box">
                <div className="to-add-product-page">
                    <button onClick={() => Router.push('/user/create')} className="to-add-product-page-btn">
                        Thêm tài khoản
                    </button>
                </div>
                <Heading title="Tất cả người dùng" />
                <div className="wrapper-user-admin table-responsive">
                    {listUser.length ? (
                        <Table
                            columns={columns}
                            dataSource={listUser}
                            rowKey="user_id"
                            pagination={false}
                        />
                    ) : (
                        <table className="table w-100 table-hover align-middle table-bordered" style={{ height: "400px" }}>
                            <tbody>
                                <tr><td colSpan={5}><Empty /></td></tr>
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Modal để chỉnh sửa người dùng */}
            <Modal
                title="Cập nhật thông tin người dùng"
                visible={isModalVisible}
                onCancel={handleCancel}
                footer={null}
            >
                <Form
                    form={form} // Đảm bảo sử dụng instance của form
                    layout="vertical"
                    onFinish={handleSave}
                >
                    {/* Email */}
                    <Form.Item
                        label="Email"
                        name="email"
                        rules={[
                            { required: true, message: 'Email không được bỏ trống' },
                            { type: 'email', message: 'Email không hợp lệ' },
                        ]}
                    >
                        <Input placeholder="Nhập email" style={{ height: '40px' }} />
                    </Form.Item>

                    {/* Chọn quyền */}
                    <Form.Item
                        label="Chọn quyền"
                        name="role_id"
                        rules={[{ required: true, message: 'Vui lòng chọn quyền người dùng' }]}
                    >
                        <Select
                            placeholder="Chọn quyền"
                            options={[
                                { value: 1, label: 'Admin' },
                                { value: 2, label: 'Customer' },
                            ]}
                            style={{ height: '40px' }}
                        />
                    </Form.Item>

                    {/* Tên khách hàng */}
                    <Form.Item
                        label="Tên khách hàng"
                        name="customer_name"
                        rules={[{ required: true, message: 'Tên khách hàng không được bỏ trống' }]}
                    >
                        <Input placeholder="Nhập tên khách hàng" style={{ height: '40px' }} />
                    </Form.Item>

                    {/* Số điện thoại */}
                    <Form.Item
                        label="Số điện thoại"
                        name="phone_number"
                        rules={[{ required: true, message: 'Số điện thoại không được bỏ trống' }]}
                    >
                        <Input placeholder="Nhập số điện thoại" style={{ height: '40px' }} />
                    </Form.Item>

                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={isLoading}
                            style={{ width: '100%', height: '40px', fontSize: '16px' }}
                        >
                            Cập nhật người dùng
                        </Button>
                    </div>
                </Form>
            </Modal>
        </div>
    );
};

export default UserManagementPage;
