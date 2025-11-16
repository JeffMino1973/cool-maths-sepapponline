import React, { useState, useEffect } from "react";
import { Class } from "@/api/entities";
import { User } from "@/api/entities";
import { StudentEnrollment } from "@/api/entities";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Users, Plus, Copy, Check } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";

const ClassCard = ({ classItem, isTeacher, onCopy }) => {
  const [studentCount, setStudentCount] = useState(0);

  useEffect(() => {
    const fetchStudentCount = async () => {
      const enrollments = await StudentEnrollment.filter({ class_code: classItem.class_code });
      setStudentCount(enrollments.length);
    };
    fetchStudentCount();
  }, [classItem.class_code]);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex justify-between items-center">
          {classItem.class_name}
          {isTeacher && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => onCopy(classItem.class_code)}
            >
              <Copy className="w-4 h-4 mr-1" />
              {classItem.class_code}
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-gray-600 mb-4">
          {isTeacher ? `${studentCount} student(s)` : `Code: ${classItem.class_code}`}
        </p>
        <Link to={createPageUrl("Park") + `?class=${classItem.class_code}`}>
          <Button className="w-full">
            Enter Class Park
          </Button>
        </Link>
      </CardContent>
    </Card>
  );
};

export default function ClassRoom() {
  const [user, setUser] = useState(null);
  const [myClasses, setMyClasses] = useState([]);
  const [joinedClasses, setJoinedClasses] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [showJoinForm, setShowJoinForm] = useState(false);
  const [className, setClassName] = useState("");
  const [joinCode, setJoinCode] = useState("");
  const [copiedCode, setCopiedCode] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        await loadClasses(currentUser.email);
      } catch (error) {
        console.error("Error loading user:", error);
      }
    };
    loadData();
  }, []);

  const loadClasses = async (userEmail) => {
    // RLS: Fetch only classes created by this teacher.
    const teacherClasses = await Class.filter({ teacher_email: userEmail });
    setMyClasses(teacherClasses);

    // RLS: Fetch enrollments for this student, then get the class details.
    const enrollments = await StudentEnrollment.filter({ student_email: userEmail });
    const classCodes = enrollments.map(e => e.class_code);
    
    if (classCodes.length > 0) {
      const allClasses = await Class.list(); // Can't filter by array, so fetch all and filter. More secure than before.
      const studentClasses = allClasses.filter(c => classCodes.includes(c.class_code));
      setJoinedClasses(studentClasses);
    } else {
      setJoinedClasses([]);
    }
  };

  const generateClassCode = () => {
    return Math.random().toString(36).substring(2, 8).toUpperCase();
  };

  const createClass = async () => {
    if (!className.trim() || !user) return;
    
    try {
      const classCode = generateClassCode();
      await Class.create({
        class_code: classCode,
        class_name: className,
        teacher_email: user.email,
      });
      
      setClassName("");
      setShowCreateForm(false);
      await loadClasses(user.email);
    } catch (error) {
      console.error("Error creating class:", error);
    }
  };

  const joinClass = async () => {
    if (!joinCode.trim() || !user) return;
    
    try {
      const code = joinCode.toUpperCase();
      const classes = await Class.filter({ class_code: code });
      if (classes.length === 0) {
        alert("Class not found!");
        return;
      }
      
      // RLS: Check if already enrolled to prevent duplicates.
      const existingEnrollment = await StudentEnrollment.filter({ class_code: code, student_email: user.email });
      if (existingEnrollment.length === 0) {
        await StudentEnrollment.create({
          class_code: code,
          student_email: user.email,
        });
      }
      
      setJoinCode("");
      setShowJoinForm(false);
      await loadClasses(user.email);
    } catch (error) {
      console.error("Error joining class:", error);
    }
  };

  const copyClassCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  if (!user) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex items-center gap-4 mb-6">
          <Link to={createPageUrl("Home")}>
            <Button variant="outline" size="icon">
              <ArrowLeft className="w-4 h-4" />
            </Button>
          </Link>
          <h1 className="text-3xl font-bold text-white">Classroom 🏫</h1>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
          <Button 
            onClick={() => setShowCreateForm(!showCreateForm)}
            className="h-16 text-lg bg-green-500 hover:bg-green-600"
          >
            <Plus className="w-6 h-6 mr-2" />
            Create Class
          </Button>
          <Button 
            onClick={() => setShowJoinForm(!showJoinForm)}
            className="h-16 text-lg bg-blue-500 hover:bg-blue-600"
          >
            <Users className="w-6 h-6 mr-2" />
            Join Class
          </Button>
        </div>

        {/* Create Class Form */}
        {showCreateForm && (
          <Card className="mb-6">
            <CardHeader><CardTitle>Create New Class</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Input
                  placeholder="Enter class name..."
                  value={className}
                  onChange={(e) => setClassName(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={createClass}>Create</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Join Class Form */}
        {showJoinForm && (
          <Card className="mb-6">
            <CardHeader><CardTitle>Join Class</CardTitle></CardHeader>
            <CardContent>
              <div className="flex gap-4">
                <Input
                  placeholder="Enter class code..."
                  value={joinCode}
                  onChange={(e) => setJoinCode(e.target.value)}
                  className="flex-1"
                />
                <Button onClick={joinClass}>Join</Button>
              </div>
            </CardContent>
          </Card>
        )}

        {/* My Classes */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-white mb-4">My Classes (Teacher)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {myClasses.map((classItem) => (
              <ClassCard key={classItem.id} classItem={classItem} isTeacher={true} onCopy={copyClassCode} />
            ))}
            {myClasses.length === 0 && <p className="text-white/70">You haven't created any classes yet.</p>}
          </div>
        </div>

        {/* Joined Classes */}
        <div>
          <h2 className="text-2xl font-bold text-white mb-4">My Classes (Student)</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {joinedClasses.map((classItem) => (
              <ClassCard key={classItem.id} classItem={classItem} isTeacher={false} />
            ))}
            {joinedClasses.length === 0 && <p className="text-white/70">You haven't joined any classes yet.</p>}
          </div>
        </div>
      </div>
    </div>
  );
}