import { useParams } from 'react-router-dom';
import { getCategoryResults, addCategoryResult, getHourse, getRiders,updateCategoryResult,deleteResult, uploadSheet } from '../../../Utils/apiServices';
import { Table, Button, Modal, Form, Select, message, Input, Upload } from 'antd';
import { useState, useEffect } from 'react';
import { DeleteOutlined, UploadOutlined } from '@ant-design/icons';

const EventResults = () => {
    const { id } = useParams();
    const [results, setResults] = useState([]);
    const [horses, setHorses] = useState([]);
    const [riders, setRiders] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [form] = Form.useForm();
    const [editingRecord, setEditingRecord] = useState(null);

    useEffect(() => {
        fetchResults();
        fetchHorsesAndRiders();
    }, [id]);

    const fetchResults = () => {
        getCategoryResults(id).then((response) => {
            setResults(response.data.data);
        });
    };

    const fetchHorsesAndRiders = async () => {
        try {
            const horsesResponse = await getHourse();
            const ridersResponse = await getRiders();
            setHorses(horsesResponse.data.data);
            setRiders(ridersResponse.data.data);    
        } catch (error) {
            message.error('Failed to fetch horses and riders');
        }
    };

    const columns = [
        {
            title: 'Order',
            dataIndex: 'order',
            key: 'order'
        },
        {
            title: 'Horse Name',
            dataIndex: 'horseName',
            key: 'horseName'
        },
        {
            title: 'Rider Name',
            dataIndex: 'riderName',
            key: 'riderName'
        },
        {
            title: 'Cleared',
            dataIndex: 'cleared',
            key: 'cleared',
            render: (cleared) => cleared ? 'Yes' : 'No'
        },
        {
            title: 'Rank',
            dataIndex: 'rank',
            key: 'rank'
        },
        {
            title: 'Penalty',
            dataIndex: 'penality',
            key: 'penality'
        },
        {
            title: 'Penalty 2',
            dataIndex: 'penalty_2',
            key: 'penalty_2'
        },
        {
            title: 'Duration',
            dataIndex: 'duration',
            key: 'duration'
        },
        {
            title: 'Timestamps',
            dataIndex: 'timestamps',
            key: 'timestamps'
        },
        {
            title: 'Percentage',
            dataIndex: 'percentage',
            key: 'percentage'
        },
        {
            title: 'Actions',
            key: 'actions',
            render: (_, record) => (
                <>
                    <Button type="link" onClick={() => handleEdit(record)}>
                        Edit
                    </Button>
                    <Button 
                        type="link" 
                        danger
                        icon={<DeleteOutlined />}
                        onClick={() => handleDelete(record.id)}
                    />
                </>
            )
        }
    ];

    const handleEdit = (record) => {
        setEditingRecord(record);
        form.setFieldsValue({
            horse_id: record.horse_id,
            rider_id: record.rider_id,
            cleared: record.cleared,
            rank: record.rank,
            penalty: record.penality,
            penalty_2: record.penalty_2,
            duration: record.duration,
            timestamps: record.timestamps,
            percentage: record.percentage,
            order: record.order
        });
        setIsModalOpen(true);
    };

    const handleSubmit = async (values) => {
        try {
            const payload = {
                horse_id: Number(values.horse_id),
                rider_id: values.rider_id ? Number(values.rider_id) : null,
                cleared: values.cleared,
                rank: values.rank ? values.rank : null,
                penality: values.penalty ? Number(values.penalty) : null,
                penalty_2: values.penalty_2 ? Number(values.penalty_2) : null,
                duration: values.duration || null,
                timestamps: values.timestamps || null,
                percentage: values.percentage ? Number(parseFloat(values.percentage).toFixed(3)) : null,
                order: values.order ? Number(values.order) : null,
                category_id: Number(id)
            };
            
            if (editingRecord) {
                payload.id = editingRecord.id;
                await updateCategoryResult(payload);
                message.success('Result updated successfully');
            } else {
                await addCategoryResult(payload);
                message.success('Result added successfully');
            }
            
            setIsModalOpen(false);
            setEditingRecord(null);
            form.resetFields();
            fetchResults();
        } catch (error) {
            console.error('Error saving result:', error);
            message.error(`Failed to ${editingRecord ? 'update' : 'add'} result`);
        }
    };

    const handleDelete = async (resultId) => {
        console.log(resultId,'12');
        try {
            await deleteResult({ id: resultId });
            message.success('Result deleted successfully');
            fetchResults();
        } catch (error) {
            console.error('Error deleting result:', error);
            message.error('Failed to delete result');
        }
    };

    const handleUploadSheet = async (info) => {
        console.log(info,'12');
        const file = info.file;
        
        if (!file) {
            message.error('No file selected');
            return;
        }
        
        try {
            const formData = new FormData();
            formData.append('file', file);
            formData.append('categoryId', id);
            
            console.log('FormData:', formData);
            console.log('File:', file);
            console.log('CategoryId:', id);
            
            await uploadSheet(formData);
            message.success('Sheet uploaded successfully');
            fetchResults(); // Refresh the results after upload
        } catch (error) {
            console.error('Error uploading sheet:', error);
            message.error('Failed to upload sheet');
        }
    };

    // const uploadProps = {
    //     beforeUpload: (file) => {
    //         const isCSV = file.type === 'text/csv' || file.name.endsWith('.csv');
    //         if (!isCSV) {
    //             message.error('You can only upload CSV files!');
    //             return false;
    //         }
    //         return false; // Prevent auto upload
    //     },
    //     onChange: (info) => {
    //         console.log(info,'12');
    //         if (info.file && info.file.originFileObj) {
    //             handleUploadSheet(info.file.originFileObj);
    //         }
    //     },
    //     showUploadList: false,
    //     accept: '.csv'
    // };

    return (
        <div className="content-wrapper" style={{ padding: '24px' }}>
            <div className="header-row" style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '24px',
                marginTop: '30px',
                flexWrap: 'wrap',
                gap: '16px'
            }}>
                <h1 style={{ 
                    margin: 0, 
                    fontSize: '24px', 
                    fontWeight: '500',
                    flexShrink: 0
                }}>Results</h1>
                <div style={{ display: 'flex', gap: '12px', flexShrink: 0 }}>
                    <Upload 
                        onChange={handleUploadSheet}
                        beforeUpload={() => false}
                        showUploadList={false}
                        accept=".csv"
                    >
                        <Button 
                            icon={<UploadOutlined />}
                            size="large"
                            style={{ 
                                borderRadius: '6px'
                            }}
                        >
                            Upload Sheet
                        </Button>
                    </Upload>
                    <Button 
                        type="primary" 
                        onClick={() => setIsModalOpen(true)}
                        size="large"
                        style={{ 
                            borderRadius: '6px'
                        }}
                    >
                        Add Result
                    </Button>
                </div>
            </div>
            
            <Table 
                columns={columns}
                dataSource={results}
                rowKey="id"
                style={{ 
                    background: 'white',
                    borderRadius: '8px',
                    boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
                }}
                pagination={{
                    pageSize: 10,
                    showSizeChanger: false,
                    showTotal: (total) => `Total ${total} items`
                }}
            />

            <Modal
                title={editingRecord ? "Edit Result" : "Add Result"}
                open={isModalOpen}
                onCancel={() => setIsModalOpen(false)}
                footer={null}
                width={500}
                style={{ top: 20 }}
                bodyStyle={{ padding: '24px' }}
            >
                <Form
                    form={form}
                    onFinish={handleSubmit}
                    layout="vertical"
                    style={{ maxWidth: '100%' }}
                >
                    <Form.Item
                        name="horse_id"
                        label="Horse"
                        rules={[{ required: true }]}
                    >
                        <Select
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                                option?.children?.toLowerCase().indexOf(input.toLowerCase()) >= 0
                            }
                        >
                            {horses.map(horse => (
                                <Select.Option key={horse.id} value={horse.id}>
                                    {horse.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="rider_id"
                        label="Rider"
                    >
                        <Select 
                            allowClear
                            showSearch
                            optionFilterProp="children"
                            filterOption={(input, option) =>
                                option?.children?.toLowerCase().indexOf(input.toLowerCase()) >= 0
                            }
                        >
                            {riders.map(rider => (
                                <Select.Option key={rider.id} value={rider.id}>
                                    {rider.name}
                                </Select.Option>
                            ))}
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="cleared"
                        label="Cleared"
                    >
                        <Select>
                            <Select.Option value={true}>Yes</Select.Option>
                            <Select.Option value={false}>No</Select.Option>
                        </Select>
                    </Form.Item>

                    <Form.Item
                        name="rank"
                        label="Rank"
                       
                    >
                        <Input 
                            type="text"
                            placeholder="Enter rank"
                        />
                    </Form.Item>

                    <Form.Item
                        name="penalty"
                        label="Penalty"
                    >
                        <Input 
                            type="number" 
                            min={0}
                            step="0.01"
                            placeholder="Enter penalty points"
                        />
                    </Form.Item>

                    <Form.Item
                        name="penalty_2"
                        label="Penalty 2"
                    >
                        <Input 
                            type="number" 
                            min={0}
                            step="1"
                            placeholder="Enter second penalty"
                        />
                    </Form.Item>

                    <Form.Item
                        name="duration"
                        label="Duration"
                    >
                        <Input 
                            type="text"
                            placeholder="Enter duration"
                        />
                    </Form.Item>

                    <Form.Item
                        name="timestamps"
                        label="Timestamps"
                    >
                        <Input 
                            type="text"
                            placeholder="Enter timestamps (e.g., 0:09, 1:54)"
                        />
                    </Form.Item>

                    <Form.Item
                        name="percentage"
                        label="Percentage"
                    >
                        <Input 
                            type="number" 
                            min={0}
                            max={100}
                            step="0.001"
                            placeholder="Enter percentage"
                        />
                    </Form.Item>

                    <Form.Item
                        name="order"
                        label="Order"
                    >
                        <Input 
                            type="number" 
                            min={1}
                            step="1"
                            placeholder="Enter order"
                        />
                    </Form.Item>

                    <Form.Item style={{ marginBottom: 0, textAlign: 'right' }}>
                        <Button 
                            type="primary" 
                            htmlType="submit"
                            size="large"
                            style={{ minWidth: '120px', borderRadius: '6px' }}
                        >
                            Submit
                        </Button>
                    </Form.Item>
                </Form>
            </Modal>
        </div>
    );
};

export default EventResults;