import React, { useState } from 'react';
import { Form, Input, Button, Select, message, Spin } from 'antd';
import axios from 'axios';
import { swtoast } from "@/mixins/swal.mixin"; // Bạn có thể dùng swal.mixin để thông báo như trong mã của bạn
import { homeAPI } from '@/config';

const CreateUserPage = () => {
    const [isLoading, setIsLoading] = useState(false);

    // Hàm để gọi API tạo người dùng
    const createUser = async (values) => {
        const { email, password, role_id, customer_name, phone_number } = values;

        setIsLoading(true);
        try {
            let newUser = {
                email,
                password,
                role_id,
                customer_name,
                phone_number,
            };

            const response = await axios.post(`${homeAPI}/users`, newUser);

            if (response.data) {
                swtoast.success({ text: 'Tạo người dùng thành công!' });
                message.success('Tạo người dùng thành công!');
                // Bạn có thể clear form sau khi tạo thành công, hoặc reset lại các input
            }
        } catch (error) {
            swtoast.error({ text: 'Đã có lỗi xảy ra. Vui lòng thử lại!' });
            console.error(error);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Spin spinning={isLoading} tip="Đang tạo người dùng...">
            <div style={{
                padding: '30px',
                backgroundColor: '#ffffff',
                boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
                borderRadius: '8px',
                textAlign: 'center',
            }}>
                <h2 style={{ fontSize: '24px', marginBottom: '20px', fontWeight: 'bold', color: '#333' }}>Thêm người dùng</h2>
                <Form
                    layout="vertical"
                    onFinish={createUser}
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
                        <Input placeholder="Nhập email" style={{ height: '40px', fontSize: '14px', width: "100%" }} />
                    </Form.Item>

                    {/* Mật khẩu */}
                    <Form.Item
                        label="Mật khẩu"
                        name="password"
                        rules={[{ required: true, message: 'Mật khẩu không được bỏ trống' }]}
                    >
                        <Input.Password placeholder="Nhập mật khẩu" style={{ height: '40px', fontSize: '14px' }} />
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
                            style={{ height: '40px', fontSize: '14px' }}
                        />
                    </Form.Item>

                    {/* Tên khách hàng */}
                    <Form.Item
                        label="Họ tên"
                        name="customer_name"
                        rules={[{ required: true, message: 'Họ tên không được bỏ trống' }]}
                    >
                        <Input placeholder="Nhập họ tên" style={{ height: '40px', fontSize: '14px' }} />
                    </Form.Item>

                    {/* Số điện thoại */}
                    <Form.Item
                        label="Số điện thoại"
                        name="phone_number"
                        rules={[{ required: true, message: 'Số điện thoại không được bỏ trống' }]}
                    >
                        <Input placeholder="Nhập số điện thoại" style={{ height: '40px', fontSize: '14px' }} />
                    </Form.Item>

                    <div style={{ display: 'flex', justifyContent: 'center', marginTop: '20px' }}>
                        <Button
                            type="primary"
                            htmlType="submit"
                            loading={isLoading}
                            style={{ width: '100%', height: '40px', fontSize: '16px' }}
                        >
                            Thêm người dùng
                        </Button>
                    </div>
                </Form>
            </div>
        </Spin>
    );
};

export default CreateUserPage;
