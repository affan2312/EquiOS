import 'package:equios/constants/app_colors.dart';
import 'package:equios/constants/textstyle.dart';
import 'package:equios/config/preference_utils.dart';
import 'package:flutter/material.dart';
import 'package:equios/feature/marketplace/repository/marketplace_repository.dart';
import 'package:equios/feature/marketplace/datasource/marketplace_datasource.dart';
import 'package:equios/network/api_service.dart';
import 'package:equios/constants/api_constants.dart';
import 'package:equios/core/file_upload_response.dart';
import 'package:image_picker/image_picker.dart';
import 'dart:io';

class MarketplaceFormScreen extends StatefulWidget {
  const MarketplaceFormScreen({super.key});

  @override
  State<MarketplaceFormScreen> createState() => _MarketplaceFormScreenState();
}

class _MarketplaceFormScreenState extends State<MarketplaceFormScreen> {
  final _formKey = GlobalKey<FormState>();
  int _currentStep = 0;
  bool _isLoading = false;

  // Form controllers
  final _horseNameController = TextEditingController();
  final _identificationNumberController = TextEditingController();
  final _birthYearController = TextEditingController();
  final _breedController = TextEditingController();
  final _colorController = TextEditingController();
  final _heightController = TextEditingController();
  final _descriptionController = TextEditingController();
  final _vetRecordsController = TextEditingController();
  final _priceController = TextEditingController();
  final _locationController = TextEditingController();
  final _sireNameController = TextEditingController();
  final _sireIdController = TextEditingController();
  final _damSireNameController = TextEditingController();
  final _damSireIdController = TextEditingController();
  final _sellerNameController = TextEditingController();
  final _sellerEmailController = TextEditingController();
  final _sellerPhoneController = TextEditingController();
  final _youtubeLinkController = TextEditingController();

  // Form values
  String _selectedGender = 'Mare';
  String _selectedType = 'Sell';
  List<String> _selectedLevels = [];
  List<String> _selectedDisciplines = [];
  List<String> _horsePhotos = [];
  List<String> _horseVideos = [];
  bool _termsAccepted = false;
  final ImagePicker _imagePicker = ImagePicker();
  final ApiProvider _apiProvider = ApiProvider();

  // Options for multi-select
  final List<String> _levelOptions = [
    'Young Horse Circuit',
    '1.00 m -1.10 m',
    '1.10 m -1.20 m',
    '1.20 m -1.30 m',
    '1.30 m -1.40 m',
    '1.40 m -1.50 m',
    '1.50m +',
    'E- Prelim -Training',
    'A- Novice -1st',
    'L- Elementary -2nd',
    'M-Medium (Adv Med) - 3rd',
    'Prix St George',
    'Intermediate'
  ];

  final List<String> _disciplineOptions = [
    'Jumping',
    'Dressage',
    'Eventing',
    'Foals',
    'Breeding'
  ];

  final List<String> _genderOptions = ['Mare', 'Gelding', 'Stallion'];
  final List<String> _typeOptions = ['Lease', 'Sell'];

  @override
  void initState() {
    super.initState();
    _loadUserData();
  }

  void _loadUserData() {
    // Pre-fill seller information if available
    // You can extend this to load user data from preferences
  }

  @override
  void dispose() {
    _horseNameController.dispose();
    _identificationNumberController.dispose();
    _birthYearController.dispose();
    _breedController.dispose();
    _colorController.dispose();
    _heightController.dispose();
    _descriptionController.dispose();
    _vetRecordsController.dispose();
    _priceController.dispose();
    _locationController.dispose();
    _sireNameController.dispose();
    _sireIdController.dispose();
    _damSireNameController.dispose();
    _damSireIdController.dispose();
    _sellerNameController.dispose();
    _sellerEmailController.dispose();
    _sellerPhoneController.dispose();
    _youtubeLinkController.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: const Color(0xFF181A1B),
      appBar: AppBar(
        backgroundColor: const Color(0xFF181A1B),
        elevation: 0,
        leading: IconButton(
          icon: Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => Navigator.pop(context),
        ),
        title: Text(
          'Create Listing',
          style: AppTextStyles.eventText.copyWith(
            fontSize: 20,
            color: AppColors.whiteColor,
          ),
        ),
      ),
      body: SafeArea(
        child: Center(
          child: Container(
            constraints: BoxConstraints(maxWidth: 450),
            child: Column(
              children: [
                // Stepper Header
                _buildStepperHeader(),

                // Form Content
                Expanded(
                  child: Form(
                    key: _formKey,
                    child: _buildCurrentStep(),
                  ),
                ),

                // Navigation Buttons
                _buildNavigationButtons(),
              ],
            ),
          ),
        ),
      ),
    );
  }

  Widget _buildStepperHeader() {
    return Container(
      padding: EdgeInsets.all(16),
      child: Row(
        children: List.generate(4, (index) {
          final isActive = index == _currentStep;
          final isCompleted = index < _currentStep;

          return Expanded(
            child: Row(
              children: [
                Expanded(
                  child: Container(
                    height: 4,
                    decoration: BoxDecoration(
                      color: isCompleted || isActive
                          ? AppColors.purpleColor
                          : Colors.grey[600],
                      borderRadius: BorderRadius.circular(2),
                    ),
                  ),
                ),
                if (index < 3) SizedBox(width: 8),
              ],
            ),
          );
        }),
      ),
    );
  }

  Widget _buildCurrentStep() {
    switch (_currentStep) {
      case 0:
        return _buildStep1();
      case 1:
        return _buildStep2();
      case 2:
        return _buildStep3();
      case 3:
        return _buildStep4();
      default:
        return _buildStep1();
    }
  }

  Widget _buildStep1() {
    return SingleChildScrollView(
      padding: EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Step 1 - EquiOS Marketplace',
            style: AppTextStyles.headingText.copyWith(
              fontSize: 20,
              color: AppColors.whiteColor,
            ),
          ),
          SizedBox(height: 8),
          Text(
            'Please fill out this form to advertise your horse on the Equios Marketplace',
            style: AppTextStyles.thinTextStyle.copyWith(
              color: Colors.white70,
              fontSize: 14,
            ),
          ),
          SizedBox(height: 24),

          // Horse Name
          _buildTextField(
            controller: _horseNameController,
            label: 'Name of the Horse *',
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter horse name';
              }
              return null;
            },
          ),

          // Identification Number
          _buildTextField(
            controller: _identificationNumberController,
            label: 'Identification Number for Horse *',
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter identification number';
              }
              return null;
            },
          ),

          // Birth Year
          _buildTextField(
            controller: _birthYearController,
            label: 'Year of Birth *',
            keyboardType: TextInputType.number,
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter birth year';
              }
              return null;
            },
          ),

          // Gender
          _buildDropdownField(
            label: 'Gender *',
            value: _selectedGender,
            items: _genderOptions,
            onChanged: (value) {
              setState(() {
                _selectedGender = value!;
              });
            },
          ),

          // Level (Multi-select)
          _buildMultiSelectField(
            label: 'Level *',
            options: _levelOptions,
            selectedOptions: _selectedLevels,
            onChanged: (options) {
              setState(() {
                _selectedLevels = options;
              });
            },
          ),

          // Breed
          _buildTextField(
            controller: _breedController,
            label: 'Breed *',
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter breed';
              }
              return null;
            },
          ),

          // Color
          _buildTextField(
            controller: _colorController,
            label: 'Color Of Horse *',
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter horse color';
              }
              return null;
            },
          ),

          // Height
          _buildTextField(
            controller: _heightController,
            label: 'Height of the horse in CM *',
            keyboardType: TextInputType.number,
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter height';
              }
              return null;
            },
          ),

          // Description
          _buildTextField(
            controller: _descriptionController,
            label: 'Description of the horse *',
            maxLines: 4,
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter description';
              }
              return null;
            },
          ),

          // Discipline (Multi-select)
          _buildMultiSelectField(
            label: 'Discipline *',
            options: _disciplineOptions,
            selectedOptions: _selectedDisciplines,
            onChanged: (options) {
              setState(() {
                _selectedDisciplines = options;
              });
            },
          ),

          // Vet Records
          _buildTextField(
            controller: _vetRecordsController,
            label: 'Vet records',
            maxLines: 2,
          ),

          // Price
          _buildTextField(
            controller: _priceController,
            label: 'Price (won\'t display in app for other riders)',
          ),

          // Type
          _buildDropdownField(
            label: 'Type',
            value: _selectedType,
            items: _typeOptions,
            onChanged: (value) {
              setState(() {
                _selectedType = value!;
              });
            },
          ),

          // Location
          _buildTextField(
            controller: _locationController,
            label: 'Location of Horse *',
            maxLines: 2,
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter location';
              }
              return null;
            },
          ),
        ],
      ),
    );
  }

  Widget _buildStep2() {
    return SingleChildScrollView(
      padding: EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Text(
                'Step 2 - Pedigree Information (Optional)',
                style: AppTextStyles.headingText.copyWith(
                  fontSize: 20,
                  color: AppColors.whiteColor,
                ),
              ),
              TextButton(
                onPressed: () {
                  setState(() {
                    _currentStep = 2;
                  });
                },
                child: Text(
                  'Skip this step',
                  style: TextStyle(
                    color: AppColors.purpleColor,
                    fontSize: 14,
                  ),
                ),
              ),
            ],
          ),
          SizedBox(height: 24),

          // Sire Name
          _buildTextField(
            controller: _sireNameController,
            label: 'Name of the sire',
          ),

          // Sire ID
          _buildTextField(
            controller: _sireIdController,
            label: 'Identification number of the sire',
          ),

          // Dam Sire Name
          _buildTextField(
            controller: _damSireNameController,
            label: 'Name of Dam Sire',
          ),

          // Dam Sire ID
          _buildTextField(
            controller: _damSireIdController,
            label: 'Identification number of Dam Sire',
          ),
        ],
      ),
    );
  }

  Widget _buildStep3() {
    return SingleChildScrollView(
      padding: EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Step 3 - Media Upload',
            style: AppTextStyles.headingText.copyWith(
              fontSize: 20,
              color: AppColors.whiteColor,
            ),
          ),
          SizedBox(height: 8),
          Text(
            'Media & Videos',
            style: AppTextStyles.thinTextStyle.copyWith(
              color: Colors.white70,
              fontSize: 14,
            ),
          ),
          SizedBox(height: 24),

          // Photos
          _buildFileUploadField(
            label: 'Photos * (min 2)',
            files: _horsePhotos,
            onFilesChanged: (files) {
              setState(() {
                _horsePhotos = files;
              });
            },
            isRequired: true,
            minFiles: 2,
          ),

          SizedBox(height: 16),

          // Videos
          _buildFileUploadField(
            label: 'My Videos (Browse) *',
            files: _horseVideos,
            onFilesChanged: (files) {
              setState(() {
                _horseVideos = files;
              });
            },
            isRequired: true,
          ),

          SizedBox(height: 16),

          // YouTube Link
          _buildTextField(
            controller: _youtubeLinkController,
            label: 'Youtube link',
          ),
        ],
      ),
    );
  }

  Widget _buildStep4() {
    return SingleChildScrollView(
      padding: EdgeInsets.all(16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Step 4 - Seller Information',
            style: AppTextStyles.headingText.copyWith(
              fontSize: 20,
              color: AppColors.whiteColor,
            ),
          ),
          SizedBox(height: 8),
          Text(
            'Seller Details & Final Submission',
            style: AppTextStyles.thinTextStyle.copyWith(
              color: Colors.white70,
              fontSize: 14,
            ),
          ),
          SizedBox(height: 24),

          // Seller Name
          _buildTextField(
            controller: _sellerNameController,
            label: 'First and last name *',
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter seller name';
              }
              return null;
            },
          ),

          // Seller Email
          _buildTextField(
            controller: _sellerEmailController,
            label: 'Email id *',
            keyboardType: TextInputType.emailAddress,
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter email';
              }
              if (!RegExp(r'^[\w-\.]+@([\w-]+\.)+[\w-]{2,4}$')
                  .hasMatch(value)) {
                return 'Please enter a valid email';
              }
              return null;
            },
          ),

          // Seller Phone
          _buildTextField(
            controller: _sellerPhoneController,
            label: 'Phone number *',
            keyboardType: TextInputType.phone,
            validator: (value) {
              if (value == null || value.isEmpty) {
                return 'Please enter phone number';
              }
              return null;
            },
          ),

          SizedBox(height: 16),

          // Terms and Conditions
          Row(
            children: [
              Checkbox(
                value: _termsAccepted,
                onChanged: (value) {
                  setState(() {
                    _termsAccepted = value ?? false;
                  });
                },
                activeColor: AppColors.purpleColor,
              ),
              Expanded(
                child: Text(
                  'I agree to the terms and conditions *',
                  style: AppTextStyles.thinTextStyle.copyWith(
                    color: Colors.white70,
                    fontSize: 14,
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildNavigationButtons() {
    return Container(
      padding: EdgeInsets.all(16),
      child: Row(
        children: [
          if (_currentStep > 0)
            Expanded(
              child: OutlinedButton(
                onPressed: () {
                  setState(() {
                    _currentStep--;
                  });
                },
                style: OutlinedButton.styleFrom(
                  foregroundColor: Colors.white,
                  side: BorderSide(color: Colors.white54),
                  padding: EdgeInsets.symmetric(vertical: 16),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12),
                  ),
                ),
                child: Text('Previous'),
              ),
            ),
          if (_currentStep > 0) SizedBox(width: 16),
          Expanded(
            child: ElevatedButton(
              onPressed: _isLoading ? null : _handleNextOrSubmit,
              style: ElevatedButton.styleFrom(
                backgroundColor: AppColors.purpleColor,
                foregroundColor: Colors.white,
                padding: EdgeInsets.symmetric(vertical: 16),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(12),
                ),
              ),
              child: _isLoading
                  ? SizedBox(
                      height: 20,
                      width: 20,
                      child: CircularProgressIndicator(
                        strokeWidth: 2,
                        valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                      ),
                    )
                  : Text(_currentStep == 3 ? 'Publish' : 'Next'),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildTextField({
    required TextEditingController controller,
    required String label,
    TextInputType? keyboardType,
    int maxLines = 1,
    String? Function(String?)? validator,
  }) {
    return Container(
      margin: EdgeInsets.only(bottom: 16),
      child: TextFormField(
        controller: controller,
        keyboardType: keyboardType,
        maxLines: maxLines,
        validator: validator,
        style: TextStyle(color: Colors.white),
        decoration: InputDecoration(
          labelText: label,
          labelStyle: TextStyle(color: Colors.white70),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: BorderSide(color: Colors.white24),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: BorderSide(color: Colors.white24),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: BorderSide(color: AppColors.purpleColor),
          ),
          errorBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: BorderSide(color: Colors.red),
          ),
          filled: true,
          fillColor: Color(0xFF232526),
        ),
      ),
    );
  }

  Widget _buildDropdownField({
    required String label,
    required String value,
    required List<String> items,
    required Function(String?) onChanged,
  }) {
    return Container(
      margin: EdgeInsets.only(bottom: 16),
      child: DropdownButtonFormField<String>(
        value: value,
        onChanged: onChanged,
        style: TextStyle(color: Colors.white),
        dropdownColor: Color(0xFF232526),
        decoration: InputDecoration(
          labelText: label,
          labelStyle: TextStyle(color: Colors.white70),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: BorderSide(color: Colors.white24),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: BorderSide(color: Colors.white24),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(12),
            borderSide: BorderSide(color: AppColors.purpleColor),
          ),
          filled: true,
          fillColor: Color(0xFF232526),
        ),
        items: items.map((String item) {
          return DropdownMenuItem<String>(
            value: item,
            child: Text(
              item,
              style: TextStyle(color: Colors.white),
            ),
          );
        }).toList(),
      ),
    );
  }

  Widget _buildMultiSelectField({
    required String label,
    required List<String> options,
    required List<String> selectedOptions,
    required Function(List<String>) onChanged,
  }) {
    return Container(
      margin: EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: TextStyle(
              color: Colors.white70,
              fontSize: 16,
            ),
          ),
          SizedBox(height: 8),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: options.map((option) {
              final isSelected = selectedOptions.contains(option);
              return FilterChip(
                label: Text(
                  option,
                  style: TextStyle(
                    color: isSelected ? Colors.white : Colors.white70,
                    fontSize: 12,
                  ),
                ),
                selected: isSelected,
                onSelected: (selected) {
                  final newSelection = List<String>.from(selectedOptions);
                  if (selected) {
                    newSelection.add(option);
                  } else {
                    newSelection.remove(option);
                  }
                  onChanged(newSelection);
                },
                backgroundColor: Color(0xFF232526),
                selectedColor: AppColors.purpleColor,
                checkmarkColor: Colors.white,
                side: BorderSide(color: Colors.white24),
              );
            }).toList(),
          ),
        ],
      ),
    );
  }

  Widget _buildFileUploadField({
    required String label,
    required List<String> files,
    required Function(List<String>) onFilesChanged,
    bool isRequired = false,
    int minFiles = 0,
  }) {
    return Container(
      margin: EdgeInsets.only(bottom: 16),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            label,
            style: TextStyle(
              color: Colors.white70,
              fontSize: 16,
            ),
          ),
          SizedBox(height: 8),
          Container(
            padding: EdgeInsets.all(16),
            decoration: BoxDecoration(
              color: Color(0xFF232526),
              borderRadius: BorderRadius.circular(12),
              border: Border.all(color: Colors.white24),
            ),
            child: Column(
              children: [
                IconButton(
                  onPressed: () async {
                    if (label.contains('Photos')) {
                      await _pickFiles(true);
                    } else {
                      await _pickVideos();
                    }
                  },
                  icon: Icon(
                      label.contains('Photos')
                          ? Icons.add_photo_alternate
                          : Icons.video_library,
                      color: AppColors.purpleColor),
                ),
                Text(
                  label.contains('Photos')
                      ? 'Tap to add photos'
                      : 'Tap to add videos',
                  style: TextStyle(color: Colors.white70, fontSize: 14),
                ),
              ],
            ),
          ),
          if (files.isNotEmpty) ...[
            SizedBox(height: 8),
            ...files.map((file) => Container(
                  padding: EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                  margin: EdgeInsets.only(bottom: 4),
                  decoration: BoxDecoration(
                    color: AppColors.purpleColor.withOpacity(0.2),
                    borderRadius: BorderRadius.circular(6),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Text(
                          file.startsWith('http')
                              ? 'Uploaded file'
                              : file.split('/').last,
                          style: TextStyle(color: Colors.white70, fontSize: 12),
                        ),
                      ),
                      IconButton(
                        onPressed: () {
                          final newFiles = List<String>.from(files);
                          newFiles.remove(file);
                          onFilesChanged(newFiles);
                        },
                        icon: Icon(Icons.close, color: Colors.red, size: 16),
                        padding: EdgeInsets.zero,
                        constraints: BoxConstraints(),
                      ),
                    ],
                  ),
                )),
          ],
        ],
      ),
    );
  }

  Future<void> _pickFiles(bool isPhotos) async {
    try {
      final List<XFile> pickedFiles = await _imagePicker.pickMultiImage(
        imageQuality: 80,
      );

      if (pickedFiles.isNotEmpty) {
        // Show loading indicator
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Row(
              children: [
                SizedBox(
                  width: 20,
                  height: 20,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                  ),
                ),
                SizedBox(width: 16),
                Text('Uploading files...'),
              ],
            ),
            backgroundColor: AppColors.purpleColor,
            duration: Duration(seconds: 2),
          ),
        );

        // Upload each file
        for (XFile file in pickedFiles) {
          await _uploadFile(file.path, isPhotos);
        }
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Error picking files: $e'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  Future<void> _pickVideos() async {
    try {
      final List<XFile> pickedFiles = await _imagePicker.pickMultiImage(
        imageQuality: 80,
      );

      if (pickedFiles.isNotEmpty) {
        // Show loading indicator
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Row(
              children: [
                SizedBox(
                  width: 20,
                  height: 20,
                  child: CircularProgressIndicator(
                    strokeWidth: 2,
                    valueColor: AlwaysStoppedAnimation<Color>(Colors.white),
                  ),
                ),
                SizedBox(width: 16),
                Text('Uploading videos...'),
              ],
            ),
            backgroundColor: AppColors.purpleColor,
            duration: Duration(seconds: 2),
          ),
        );

        // Upload each video
        for (XFile file in pickedFiles) {
          await _uploadFile(file.path, false);
        }
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Error picking videos: $e'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  Future<void> _uploadFile(String filePath, bool isPhotos) async {
    try {
      final fieldName = isPhotos ? 'pdf' : 'video';
      final response = await _apiProvider.uploadFile(
        ApiConstants.uploadFile,
        filePath,
        fieldName,
      );

      final uploadResponse = FileUploadResponse.fromJson(response);

      if (uploadResponse.file.isNotEmpty) {
        setState(() {
          if (isPhotos) {
            _horsePhotos.add(uploadResponse.file.first);
          } else {
            _horseVideos.add(uploadResponse.file.first);
          }
        });

        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('File uploaded successfully!'),
            backgroundColor: Colors.green,
            duration: Duration(seconds: 2),
          ),
        );
      }
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Failed to upload file: $e'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  void _handleNextOrSubmit() {
    if (_currentStep < 3) {
      // Validate current step
      if (_validateCurrentStep()) {
        setState(() {
          _currentStep++;
        });
      }
    } else {
      // Submit form
      _submitForm();
    }
  }

  bool _validateCurrentStep() {
    switch (_currentStep) {
      case 0:
        if (_selectedLevels.isEmpty) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Please select at least one level'),
              backgroundColor: Colors.red,
            ),
          );
          return false;
        }
        if (_selectedDisciplines.isEmpty) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Please select at least one discipline'),
              backgroundColor: Colors.red,
            ),
          );
          return false;
        }
        return _formKey.currentState!.validate();
      case 2:
        if (_horsePhotos.length < 2) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Please upload at least 2 photos'),
              backgroundColor: Colors.red,
            ),
          );
          return false;
        }
        if (_horseVideos.isEmpty) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Please upload at least one video'),
              backgroundColor: Colors.red,
            ),
          );
          return false;
        }
        return true;
      case 3:
        if (!_termsAccepted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Please accept terms and conditions'),
              backgroundColor: Colors.red,
            ),
          );
          return false;
        }
        return _formKey.currentState!.validate();
      default:
        return true;
    }
  }

  void _submitForm() async {
    if (!_validateCurrentStep()) return;

    setState(() {
      _isLoading = true;
    });

    try {
      final formData = {
        'horse_name': _horseNameController.text,
        'userid': PreferenceUtils.getUserId(),
        'horse_identification_number': _identificationNumberController.text,
        'horse_birth_year': _birthYearController.text,
        'horse_gender': _selectedGender,
        'horse_level': _selectedLevels.join(', '),
        'horse_breed': _breedController.text,
        'horse_color': _colorController.text,
        'horse_height_cm': _heightController.text,
        'horse_description': _descriptionController.text,
        'horse_discipline': _selectedDisciplines.join(', '),
        'vet_records': _vetRecordsController.text,
        'price': _priceController.text,
        'type': _selectedType,
        'horse_location': _locationController.text,
        'sire_name': _sireNameController.text,
        'sire_identification_number': _sireIdController.text,
        'dam_sire_name': _damSireNameController.text,
        'dam_sire_identification_number': _damSireIdController.text,
        'horse_photos': _horsePhotos.join(', '),
        'horse_videos': _horseVideos.join(', '),
        'youtube_link': _youtubeLinkController.text,
        'seller_name': _sellerNameController.text,
        'seller_email': _sellerEmailController.text,
        'seller_phone': _sellerPhoneController.text,
        'terms_and_conditions': _termsAccepted.toString(),
      };

      final repo = MarketplaceRepositoryImpl(
        marketplaceRemoteDatasource: MarketplaceRemoteDatasourceImpl(),
      );

      final result = await repo.createMarketplaceListing(formData);

      result.fold(
        (failure) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Failed to create listing: ${failure.toString()}'),
              backgroundColor: Colors.red,
            ),
          );
        },
        (response) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: Text('Listing created successfully!'),
              backgroundColor: Colors.green,
            ),
          );
          Navigator.pop(context, true); // Return true to indicate success
        },
      );
    } catch (e) {
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Error: $e'),
          backgroundColor: Colors.red,
        ),
      );
    } finally {
      setState(() {
        _isLoading = false;
      });
    }
  }
}
